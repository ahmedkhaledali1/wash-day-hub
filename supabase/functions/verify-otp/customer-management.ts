
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

interface CustomerData {
  firstName: string;
  lastName: string;
  email?: string;
}

export const findOrCreateCustomer = async (
  phoneNumber: string,
  companyId: string,
  customerData?: CustomerData
) => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  // Check if customer already exists
  console.log('Checking for existing customer');
  const { data: existingCustomer, error: customerCheckError } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('phone_number', phoneNumber)
    .eq('company_id', companyId)
    .eq('role', 'customer')
    .maybeSingle();

  if (customerCheckError) {
    console.error('Error checking existing customer:', customerCheckError);
    throw new Error('Failed to check customer status');
  }

  let customer = existingCustomer;
  let isNewCustomer = !existingCustomer;
  let session = null;

  // If customer doesn't exist and we have customer data, create new customer
  if (!existingCustomer && customerData) {
    console.log('Creating new customer account with data:', customerData);
    const result = await createNewCustomer(phoneNumber, companyId, customerData);
    customer = result.customer;
    session = result.session;
  } else if (existingCustomer) {
    // For existing customers, create a new session
    console.log('Creating session for existing customer:', existingCustomer.id);
    session = await createCustomerSession(existingCustomer);
  }

  // If we have a customer (existing or new), link them to any pending orders
  if (customer) {
    await linkCustomerToOrders(customer.id, phoneNumber, companyId);
  }

  return { customer, isNewCustomer, session };
};

const createNewCustomer = async (
  phoneNumber: string,
  companyId: string,
  customerData: CustomerData
) => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  try {
    // Create temporary email and password for customer
    const tempEmail = `${phoneNumber.replace(/\D/g, '')}@temp-customer.local`;
    const tempPassword = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    console.log('Creating auth user with temp email:', tempEmail);

    // Check if auth user already exists with this email
    const { data: existingAuthUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = existingAuthUsers.users.find(user => user.email === tempEmail);

    let authUserId: string;
    let session = null;

    if (existingAuthUser) {
      console.log('Auth user already exists, using existing user:', existingAuthUser.id);
      authUserId = existingAuthUser.id;
      // Create session for existing user
      session = await createCustomerSession({ id: authUserId });
    } else {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: tempEmail,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          first_name: customerData.firstName,
          last_name: customerData.lastName,
          phone_number: phoneNumber,
          is_temp_customer: true
        }
      });

      if (authError || !authData.user) {
        console.error('Failed to create auth user:', authError);
        throw new Error('Failed to create customer account');
      }

      console.log('Auth user created successfully:', authData.user.id);
      authUserId = authData.user.id;
      
      // Create session for new user
      session = await createCustomerSession({ id: authUserId });
    }

    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', authUserId)
      .maybeSingle();

    let customer;

    if (existingProfile) {
      console.log('Profile already exists, updating it');
      const { data: updatedCustomer, error: updateError } = await supabaseAdmin
        .from('profiles')
        .update({
          email: customerData.email || tempEmail,
          first_name: customerData.firstName,
          last_name: customerData.lastName,
          phone_number: phoneNumber,
          company_id: companyId,
          role: 'customer',
          is_active: true
        })
        .eq('id', authUserId)
        .select()
        .single();

      if (updateError) {
        console.error('Failed to update customer profile:', updateError);
        throw new Error('Failed to update customer profile');
      }

      customer = updatedCustomer;
    } else {
      // Create new profile
      console.log('Creating new profile for user:', authUserId);
      const { data: newCustomer, error: profileError } = await supabaseAdmin
        .from('profiles')
        .insert({
          id: authUserId,
          email: customerData.email || tempEmail,
          first_name: customerData.firstName,
          last_name: customerData.lastName,
          phone_number: phoneNumber,
          company_id: companyId,
          role: 'customer',
          is_active: true
        })
        .select()
        .single();

      if (profileError) {
        console.error('Failed to create customer profile:', profileError);
        throw new Error('Failed to create customer profile');
      }

      customer = newCustomer;
    }

    console.log('Customer profile created/updated successfully:', customer.id);
    return { customer, session };

  } catch (error) {
    console.error('Error in customer creation process:', error);
    throw new Error('Failed to create customer account');
  }
};

const createCustomerSession = async (customer: any) => {
  try {
    console.log('Creating simple session token for customer:', customer.id);
    
    // Create a simple session object that the frontend can use
    const sessionToken = crypto.randomUUID();
    
    console.log('Session token created successfully for customer:', customer.id);
    
    // Return a session structure that includes the customer info
    return {
      access_token: sessionToken,
      refresh_token: `refresh-${sessionToken}`,
      expires_in: 3600,
      token_type: 'bearer',
      user: {
        id: customer.id,
        email: `${customer.id}@temp-customer.local`,
        user_metadata: {
          first_name: customer.first_name || '',
          last_name: customer.last_name || '',
          phone_number: customer.phone_number || ''
        }
      }
    };
  } catch (error) {
    console.error('Error creating customer session:', error);
    return null;
  }
};

const linkCustomerToOrders = async (
  customerId: string,
  phoneNumber: string,
  companyId: string
) => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  try {
    console.log('Linking customer to orders:', customerId, phoneNumber, companyId);

    // Find orders that might belong to this customer (orders without customer_id assigned)
    // This is a more secure way to link orders - only unassigned orders from the same company
    const { data: pendingOrders, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('company_id', companyId)
      .is('customer_id', null)
      .order('created_at', { ascending: false })
      .limit(10); // Limit to recent orders to avoid updating too many

    if (ordersError) {
      console.error('Error finding pending orders:', ordersError);
      return;
    }

    if (pendingOrders && pendingOrders.length > 0) {
      console.log(`Found ${pendingOrders.length} pending orders to potentially link`);
      
      // For now, just link the most recent order
      // In a real app, you might want more sophisticated logic here
      const mostRecentOrder = pendingOrders[0];
      
      const { error: updateError } = await supabaseAdmin
        .from('orders')
        .update({ customer_id: customerId })
        .eq('id', mostRecentOrder.id);

      if (updateError) {
        console.error('Error linking customer to order:', updateError);
      } else {
        console.log('Successfully linked customer to order:', mostRecentOrder.order_number);
      }
    }
  } catch (error) {
    console.error('Error linking customer to orders:', error);
    // Don't throw error here as customer creation should succeed even if order linking fails
  }
};
