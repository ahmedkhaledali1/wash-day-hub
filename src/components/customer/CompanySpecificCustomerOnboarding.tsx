
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCustomerOnboarding } from './hooks/useCustomerOnboarding';
import { useCompanyDomainContext } from './CompanyDomainProvider';
import { OrderHeader } from './components/OrderHeader';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { PhoneNumberStep } from './steps/PhoneNumberStep';
import { OTPVerificationStep } from './steps/OTPVerificationStep';
import { SignupStep } from './steps/SignupStep';
import { SuccessStep } from './steps/SuccessStep';

const CompanySpecificCustomerOnboarding = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { company: domainCompany } = useCompanyDomainContext();
  const [orderCompany, setOrderCompany] = useState<any>(null);
  const {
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
  } = useCustomerOnboarding();

  console.log('CompanySpecificCustomerOnboarding: Rendering with:', {
    token,
    step,
    hasOrder: !!order,
    hasDomainCompany: !!domainCompany,
    pathname: window.location.pathname,
    fullUrl: window.location.href
  });

  // Check if we're on root path without a token
  useEffect(() => {
    if (window.location.pathname === '/' && (!token || !token.trim())) {
      console.log('CompanySpecificCustomerOnboarding: User is on root path without QR token');
      setStep('loading'); // Will show QR guidance error
      return;
    }
  }, [token, setStep]);

  useEffect(() => {
    if (token && token.trim()) {
      console.log('CompanySpecificCustomerOnboarding: Fetching order for token:', token);
      fetchOrderByQR(token.trim());
    } else {
      console.error('CompanySpecificCustomerOnboarding: No valid token found in URL');
      setStep('loading'); // Stay in loading state to show error
    }
  }, [token, fetchOrderByQR, setStep]);

  // Extract company information from the order when it's loaded
  useEffect(() => {
    if (order && order.company) {
      console.log('CompanySpecificCustomerOnboarding: Setting order company:', order.company);
      setOrderCompany(order.company);
    }
  }, [order]);

  if (step === 'loading') {
    // Show loading state while fetching order, or error state if no valid token
    if (!token || !token.trim()) {
      console.log('CompanySpecificCustomerOnboarding: No token, showing QR guidance error');
      return <ErrorState title="QR Code Required" message="Please scan a valid QR code to access your order." />;
    }
    return <LoadingState />;
  }

  if (!token || !token.trim()) {
    console.log('CompanySpecificCustomerOnboarding: Invalid token, showing QR guidance error');
    return <ErrorState title="QR Code Required" message="Please scan a valid QR code to access your order." />;
  }

  if (!order) {
    console.log('CompanySpecificCustomerOnboarding: No order found, showing error state');
    return <ErrorState />;
  }

  // Use company from order or domain company
  const currentCompany = orderCompany || domainCompany;

  // If we have a domain company, verify the order belongs to this company
  if (domainCompany && order.company_id !== domainCompany.id) {
    console.warn('CompanySpecificCustomerOnboarding: Order company mismatch', {
      orderCompanyId: order.company_id,
      domainCompanyId: domainCompany.id
    });
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Order</h2>
          <p className="text-gray-600">
            This order doesn't belong to {domainCompany.name}.
          </p>
        </div>
      </div>
    );
  }

  console.log('CompanySpecificCustomerOnboarding: Order found, rendering step:', step);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto px-4">
        <OrderHeader order={order} />

        {step === 'phone' && (
          <PhoneNumberStep
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            onSendOTP={sendOTP}
            loading={loading}
          />
        )}

        {step === 'otp' && (
          <OTPVerificationStep
            phoneNumber={phoneNumber}
            otpCode={otpCode}
            setOtpCode={setOtpCode}
            receivedOtp={receivedOtp}
            onVerifyOTP={verifyOTP}
            onBack={() => setStep('phone')}
            loading={loading}
          />
        )}

        {step === 'signup' && (
          <SignupStep
            customerData={customerData}
            setCustomerData={setCustomerData}
            onCompleteSignup={completeSignup}
            loading={loading}
          />
        )}

        {step === 'success' && (
          <SuccessStep
            order={order}
            phoneNumber={phoneNumber}
          />
        )}
      </div>
    </div>
  );
};

export default CompanySpecificCustomerOnboarding;
