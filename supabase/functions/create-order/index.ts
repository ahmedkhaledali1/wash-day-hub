
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateOrderRequest {
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    service: string;
  }>;
  adjustment: number;
  paymentTiming: 'pay_now' | 'pay_later' | null;
  paymentMethod: 'cash' | 'card' | 'online' | null;
  amountReceived: number;
  readyDate: string | null;
  pictures: string[];
  notes?: string;
  totalAmount: number;
  pickupDate?: string;
  deliveryDate?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Create order request received');
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('No authorization header provided');
      return new Response(
        JSON.stringify({ error: 'No authorization header provided' }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        },
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    );

    // Verify user is authenticated
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('Authentication failed:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log('User authenticated:', user.id);

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, company_id')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Unable to verify user permissions' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log('User profile:', profile);

    // Check if user is employee or company admin
    if (!['employee', 'company_admin'].includes(profile.role)) {
      console.error('Insufficient permissions. User role:', profile.role);
      return new Response(
        JSON.stringify({ error: 'Only employees and company admins can create orders' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    let requestData: CreateOrderRequest;
    try {
      requestData = await req.json();
    } catch (jsonError) {
      console.error('Invalid JSON in request body:', jsonError);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }
    
    console.log('Order data received:', {
      items: requestData.items?.length,
      totalAmount: requestData.totalAmount,
      adjustment: requestData.adjustment,
      paymentTiming: requestData.paymentTiming,
      paymentMethod: requestData.paymentMethod,
      amountReceived: requestData.amountReceived,
      pictures: requestData.pictures?.length || 0,
      companyId: profile.company_id
    });

    // Validate required fields
    if (!requestData.items || requestData.items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Items are required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    if (!requestData.totalAmount || requestData.totalAmount <= 0) {
      return new Response(
        JSON.stringify({ error: 'Valid total amount is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Generate unique QR code token
    const qrCodeToken = crypto.randomUUID();
    console.log('Generated QR token:', qrCodeToken);

    // Generate order number
    const { data: orderNumberData, error: orderNumberError } = await supabase
      .rpc('generate_order_number', { company_id: profile.company_id });

    if (orderNumberError) {
      console.error('Order number generation failed:', orderNumberError);
      return new Response(
        JSON.stringify({ error: 'Failed to generate order number' }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log('Generated order number:', orderNumberData);

    // Create comprehensive order data with picture URLs
    const orderData = {
      company_id: profile.company_id,
      employee_id: user.id,
      order_number: orderNumberData,
      qr_code_token: qrCodeToken,
      items: requestData.items,
      notes: requestData.notes,
      total_amount: requestData.totalAmount,
      pickup_date: requestData.pickupDate,
      delivery_date: requestData.deliveryDate,
      ready_date: requestData.readyDate,
      payment_timing: requestData.paymentTiming,
      payment_method: requestData.paymentMethod,
      amount_received: requestData.amountReceived || 0,
      adjustment_amount: requestData.adjustment || 0,
      pictures_urls: requestData.pictures || [],
      status: 'Pending'
    };

    console.log('Creating order with data:', {
      ...orderData,
      pictures_count: orderData.pictures_urls.length
    });

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (orderError) {
      console.error('Order creation failed:', orderError);
      return new Response(
        JSON.stringify({ error: 'Failed to create order', details: orderError.message }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log('Order created successfully:', {
      id: order.id,
      orderNumber: order.order_number,
      qrToken: order.qr_code_token,
      picturesCount: order.pictures_urls?.length || 0,
      companyId: order.company_id
    });

    // Generate QR code URL
    const originHeader = req.headers.get('origin');
    const refererHeader = req.headers.get('referer');
    
    let baseUrl = 'https://lovable.dev';
    
    if (originHeader) {
      baseUrl = originHeader;
    } else if (refererHeader) {
      try {
        const refererUrl = new URL(refererHeader);
        baseUrl = refererUrl.origin;
      } catch (e) {
        console.log('Could not parse referer header, using fallback');
      }
    }
    
    if (!originHeader && !refererHeader) {
      try {
        const requestUrl = new URL(req.url);
        if (requestUrl.hostname.includes('lovable')) {
          baseUrl = `https://${requestUrl.hostname.split('.')[0]}.lovable.dev`;
        }
      } catch (e) {
        console.log('Could not construct URL from request, using default');
      }
    }
    
    const qrCodeUrl = `${baseUrl}/qr/${qrCodeToken}`;
    console.log('Generated QR URL:', qrCodeUrl);
    
    return new Response(
      JSON.stringify({
        success: true,
        order: order,
        qrCodeUrl: qrCodeUrl
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error('Unexpected error in create-order:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        details: error.message
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }
};

serve(handler);
