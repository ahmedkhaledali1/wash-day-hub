
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the JWT from the request
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    // Get user from JWT
    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )

    if (userError || !user) {
      throw new Error('Invalid user token')
    }

    console.log('Processing payment reception for user:', user.id)

    const { orderId, paymentMethodId, amount } = await req.json()

    if (!orderId || !paymentMethodId || !amount) {
      throw new Error('Missing required parameters: orderId, paymentMethodId, amount')
    }

    if (amount <= 0) {
      throw new Error('Payment amount must be greater than 0')
    }

    // Get user's profile to verify company access
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('company_id, role')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      throw new Error('User profile not found')
    }

    // Get the order to validate
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, order_number, company_id, total_amount, amount_received')
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      throw new Error('Order not found')
    }

    // Verify user has access to this order's company
    if (order.company_id !== profile.company_id) {
      throw new Error('Unauthorized access to order')
    }

    // Verify payment method belongs to the company and is enabled
    const { data: paymentMethod, error: methodError } = await supabase
      .from('company_payment_methods')
      .select('id, name, enabled')
      .eq('id', paymentMethodId)
      .eq('company_id', profile.company_id)
      .eq('enabled', true)
      .single()

    if (methodError || !paymentMethod) {
      throw new Error('Invalid or disabled payment method')
    }

    // Calculate current due amount
    const currentReceived = order.amount_received || 0
    const dueAmount = order.total_amount - currentReceived
    
    if (amount > dueAmount) {
      throw new Error(`Payment amount ($${amount}) exceeds due amount ($${dueAmount.toFixed(2)})`)
    }

    // Update the order with the new payment
    const newAmountReceived = currentReceived + amount
    
    const { error: updateError } = await supabase
      .from('orders')
      .update({ 
        amount_received: newAmountReceived,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)

    if (updateError) {
      throw new Error('Failed to update order payment')
    }

    console.log(`Payment received: Order ${order.order_number}, Amount: $${amount}, Method: ${paymentMethod.name}`)

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Payment received successfully',
        data: {
          orderId,
          orderNumber: order.order_number,
          paymentAmount: amount,
          paymentMethod: paymentMethod.name,
          totalReceived: newAmountReceived,
          remainingDue: order.total_amount - newAmountReceived
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error in receive-payment function:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
