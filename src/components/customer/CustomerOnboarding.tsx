
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCustomerOnboarding } from './hooks/useCustomerOnboarding';
import { OrderHeader } from './components/OrderHeader';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { PhoneNumberStep } from './steps/PhoneNumberStep';
import { OTPVerificationStep } from './steps/OTPVerificationStep';
import { SignupStep } from './steps/SignupStep';
import { SuccessStep } from './steps/SuccessStep';

const CustomerOnboarding = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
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

  console.log('CustomerOnboarding: Rendering with:', {
    token,
    step,
    hasOrder: !!order,
    pathname: window.location.pathname,
    fullUrl: window.location.href
  });

  useEffect(() => {
    if (token && token.trim()) {
      console.log('CustomerOnboarding: Fetching order for token:', token);
      fetchOrderByQR(token.trim());
    } else {
      console.error('CustomerOnboarding: No token found in URL params');
      setStep('loading'); // Will show error state
    }
  }, [token, fetchOrderByQR]);

  if (step === 'loading') {
    if (!token || !token.trim()) {
      console.log('CustomerOnboarding: No token, showing QR guidance error');
      return <ErrorState title="QR Code Required" message="Please scan a valid QR code to access your order." />;
    }
    return <LoadingState />;
  }

  if (!order) {
    console.log('CustomerOnboarding: No order found, showing error state');
    return <ErrorState />;
  }

  console.log('CustomerOnboarding: Order found, rendering step:', step);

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

export default CustomerOnboarding;
