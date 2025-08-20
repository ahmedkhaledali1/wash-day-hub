
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export type OnboardingStep = 'loading' | 'phone' | 'otp' | 'signup' | 'success';

export interface CustomerData {
  firstName: string;
  lastName: string;
  email: string;
}

export interface Order {
  id: string;
  order_number: string;
  company_id: string;
  items: any[];
  total_amount: number;
  company: {
    id: string;
    name: string;
  };
}

export const useCustomerOnboarding = () => {
  const [step, setStep] = useState<OnboardingStep>('loading');
  const [order, setOrder] = useState<Order | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [customerData, setCustomerData] = useState<CustomerData>({
    firstName: '',
    lastName: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);

  const handleSuccessfulAuth = async (sessionData: any) => {
    try {
      console.log('useCustomerOnboarding: Handling successful auth with data:', sessionData);
      
      // Create a temporary session for the customer to access the dashboard
      if (sessionData.session && sessionData.customer) {
        console.log('useCustomerOnboarding: Creating temporary customer session');
        
        // Store customer info and order details in localStorage for the dashboard
        localStorage.setItem('temp_customer_session', JSON.stringify({
          customer: sessionData.customer,
          session: sessionData.session,
          order: order, // Include the order information
          timestamp: Date.now()
        }));
      }

      // Show success message
      toast({
        title: sessionData.isNewCustomer ? "Welcome!" : "Welcome back!",
        description: "Taking you to your dashboard...",
      });

      // Immediate redirect to customer dashboard
      console.log('useCustomerOnboarding: Redirecting to customer dashboard');
      setTimeout(() => {
        window.location.href = '/customer';
      }, 1000);

    } catch (error) {
      console.error('useCustomerOnboarding: Error in handleSuccessfulAuth:', error);
      // Fallback: redirect anyway but store minimal data
      localStorage.setItem('temp_customer_session', JSON.stringify({
        customer: sessionData.customer || { first_name: 'Customer' },
        order: order,
        timestamp: Date.now()
      }));
      setTimeout(() => {
        window.location.href = '/customer';
      }, 1000);
    }
  };

  const fetchOrderByQR = useCallback(async (token: string) => {
    console.log('useCustomerOnboarding: Starting fetchOrderByQR with token:', token);
    
    if (!token || token.trim() === '') {
      console.error('useCustomerOnboarding: Invalid or empty token provided');
      toast({
        title: "Error",
        description: "Invalid QR code token",
        variant: "destructive",
      });
      setStep('loading'); // Stay in loading to show error
      return;
    }

    try {
      setStep('loading');
      console.log('useCustomerOnboarding: Fetching order with token:', token);
      
      const { data, error } = await supabase.functions.invoke('get-order-by-qr', {
        body: { token: token.trim() }
      });

      console.log('useCustomerOnboarding: Order fetch response:', { data, error });

      if (error) {
        console.error('useCustomerOnboarding: Supabase function error:', error);
        throw error;
      }

      if (data?.error) {
        console.error('useCustomerOnboarding: Function returned error:', data.error);
        throw new Error(data.error);
      }

      if (data?.success && data?.order) {
        console.log('useCustomerOnboarding: Order found successfully:', data.order.order_number);
        setOrder(data.order);
        setStep('phone');
      } else {
        console.error('useCustomerOnboarding: Unexpected response format:', data);
        throw new Error('Order not found - invalid response from server');
      }

    } catch (error: any) {
      console.error('useCustomerOnboarding: Error fetching order:', error);
      
      // More specific error handling
      if (error.message?.includes('Order not found')) {
        toast({
          title: "Order Not Found",
          description: "This QR code doesn't match any orders. Please check with the store.",
          variant: "destructive",
        });
      } else if (error.message?.includes('Invalid QR token format')) {
        toast({
          title: "Invalid QR Code",
          description: "This QR code format is not valid. Please scan a valid order QR code.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Unable to load order. Please try again.",
          variant: "destructive",
        });
      }
      
      // Set to loading state so ErrorState component can handle display
      setStep('loading');
    }
  }, []);

  const sendOTP = async () => {
    if (!phoneNumber.trim()) {
      toast({
        title: "Error",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }

    if (!order?.company_id) {
      toast({
        title: "Error",
        description: "Order information is missing",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log('Sending OTP for phone:', phoneNumber, 'company:', order.company_id);
      
      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: {
          phoneNumber: phoneNumber.trim(),
          companyId: order.company_id
        }
      });

      console.log('Send OTP response:', data, error);

      if (error) {
        console.error('Send OTP error:', error);
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      // Store the OTP for testing purposes (in real app, this would be sent via SMS)
      if (data.otp) {
        setReceivedOtp(data.otp);
        console.log('OTP received for testing:', data.otp);
      }

      toast({
        title: "Success",
        description: "OTP sent to your phone number",
      });

      setStep('otp');
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (!otpCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter the OTP code",
        variant: "destructive",
      });
      return;
    }

    if (!order?.company_id) {
      toast({
        title: "Error",
        description: "Order information is missing",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log('Verifying OTP:', {
        phone: phoneNumber.trim(),
        otp: otpCode.trim(),
        companyId: order.company_id,
        orderId: order.id
      });

      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: {
          phoneNumber: phoneNumber.trim(),
          otpCode: otpCode.trim(),
          companyId: order.company_id,
          orderId: order.id
        }
      });

      console.log('Verify OTP response:', data, error);

      if (error) {
        console.error('Verify OTP error:', error);
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.success) {
        setOtpVerified(true);
        
        if (data.isNewCustomer) {
          console.log('New customer detected, going to signup');
          setStep('signup');
        } else {
          console.log('Existing customer detected, handling authentication');
          await handleSuccessfulAuth(data);
        }
      } else {
        throw new Error('Verification failed');
      }
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      toast({
        title: "Error",
        description: error.message || "Invalid OTP code",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const completeSignup = async () => {
    if (!customerData.firstName.trim() || !customerData.lastName.trim()) {
      toast({
        title: "Error",
        description: "Please fill in your name",
        variant: "destructive",
      });
      return;
    }

    if (!order?.company_id || !otpVerified) {
      toast({
        title: "Error",
        description: "Order information is missing or OTP not verified",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log('Completing signup with customer data:', customerData);

      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: {
          phoneNumber: phoneNumber.trim(),
          otpCode: otpCode.trim(),
          companyId: order.company_id,
          orderId: order.id,
          customerData: customerData
        }
      });

      console.log('Complete signup response:', data, error);

      if (error) {
        console.error('Complete signup error:', error);
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.success) {
        console.log('Signup completed successfully, handling authentication');
        await handleSuccessfulAuth(data);
      } else {
        throw new Error('Account creation failed');
      }
    } catch (error: any) {
      console.error('Error completing signup:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    setStep,
    order,
    phoneNumber,
    setPhoneNumber,
    otpCode,
    setOtpCode,
    customerData,
    setCustomerData,
    loading,
    receivedOtp,
    fetchOrderByQR,
    sendOTP,
    verifyOTP,
    completeSignup
  };
};
