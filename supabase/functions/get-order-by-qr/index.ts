
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let qrToken: string | null = null;

    // Handle both GET and POST requests
    if (req.method === 'GET') {
      const url = new URL(req.url);
      qrToken = url.searchParams.get('token');
      console.log('GET request - QR Token from query:', qrToken);
    } else if (req.method === 'POST') {
      try {
        const body = await req.json();
        qrToken = body.token;
        console.log('POST request - QR Token from body:', qrToken);
      } catch (e) {
        console.error('Failed to parse request body:', e);
      }
    }

    console.log('Processing QR Token:', qrToken);

    if (!qrToken || qrToken.trim() === '') {
      console.error('No QR token provided or token is empty');
      return new Response(
        JSON.stringify({ 
          error: 'QR token is required',
          debug: {
            method: req.method,
            url: req.url,
            token: qrToken
          }
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    // Clean the token
    qrToken = qrToken.trim();

    // Validate QR token format (UUID format)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(qrToken)) {
      console.error('Invalid QR token format. Token:', qrToken);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid QR token format',
          debug: {
            token: qrToken,
            expectedFormat: 'UUID'
          }
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Looking for order with QR token:', qrToken);

    // Get order by QR token with detailed logging
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        company:companies(*),
        employee:profiles!orders_employee_id_fkey(first_name, last_name)
      `)
      .eq('qr_code_token', qrToken)
      .maybeSingle();

    console.log('Order query result:', {
      found: !!order,
      error: orderError,
      orderNumber: order?.order_number,
      companyId: order?.company_id
    });

    if (orderError) {
      console.error('Order query error:', orderError);
      
      return new Response(
        JSON.stringify({ 
          error: 'Database error',
          message: 'Unable to fetch order data. Please try again later.',
          debug: {
            qrToken,
            error: orderError.message,
            code: orderError.code
          }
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

    if (!order) {
      console.error('No order found for token:', qrToken);
      
      // Debug: Check if there are any orders at all
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('qr_code_token, order_number, company_id, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      console.log('Recent orders in database:', recentOrders?.map(o => ({
        orderNumber: o.order_number,
        qrToken: o.qr_code_token?.substring(0, 8) + '...',
        companyId: o.company_id,
        createdAt: o.created_at
      })));
      
      return new Response(
        JSON.stringify({ 
          error: 'Order not found',
          message: 'No order found with this QR code. Please check the QR code and try again.',
          debug: {
            searchedToken: qrToken,
            recentOrdersCount: recentOrders?.length || 0,
            recentOrders: recentOrders?.slice(0, 2).map(o => ({
              orderNumber: o.order_number,
              tokenPreview: o.qr_code_token?.substring(0, 8) + '...'
            })) || []
          }
        }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          },
        }
      );
    }

    console.log('Order found successfully:', {
      orderNumber: order.order_number,
      id: order.id,
      companyName: order.company?.name,
      createdAt: order.created_at
    });

    return new Response(
      JSON.stringify({
        success: true,
        order: order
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
    console.error('Unexpected error getting order:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: 'An unexpected error occurred. Please try again later.',
        debug: {
          error: error.message,
          stack: error.stack
        }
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
