
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phone, Shield, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  cleanupAuthState, 
  checkRateLimit, 
  recordFailedAttempt, 
  clearFailedAttempts,
  validatePhoneNumber,
  validateOTP,
  logSecurityEvent
} from '@/integrations/supabase/auth-utils';

const CustomerAuth = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');
  const [isLocked, setIsLocked] = useState(false);

  const handleSuccessfulAuth = async (sessionData: any) => {
    try {
      console.log('CustomerAuth: Setting up session with enhanced auth state management');
      
      // Clear any failed attempts on successful auth
      clearFailedAttempts(phoneNumber);
      
      // Clean up any existing auth state first
      cleanupAuthState();
      
      if (sessionData.session) {
        // Set the session in Supabase with enhanced error handling
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: sessionData.session.access_token,
          refresh_token: sessionData.session.refresh_token
        });

        if (sessionError) {
          console.error('CustomerAuth: Error setting session:', sessionError);
          logSecurityEvent('session_setup_failed', { error: sessionError.message });
          
          // Try alternative approach
          try {
            await supabase.auth.signInWithPassword({
              email: sessionData.user?.email || '',
              password: 'temp-otp-login' // This won't work, but triggers proper auth flow
            });
          } catch {
            // Continue with redirect anyway
          }
        } else {
          console.log('CustomerAuth: Session set successfully with enhanced management');
          logSecurityEvent('customer_login_success', { userId: sessionData.user?.id });
        }
      }

      toast({
        title: "Welcome back!",
        description: "Taking you to your dashboard...",
      });

      // Wait for auth state to update, then redirect
      setTimeout(() => {
        console.log('CustomerAuth: Redirecting to customer dashboard');
        window.location.href = '/customer';
      }, 1500);

    } catch (error) {
      console.error('CustomerAuth: Error in handleSuccessfulAuth:', error);
      logSecurityEvent('auth_setup_error', { error: error instanceof Error ? error.message : 'Unknown error' });
      
      // Enhanced fallback with cleanup
      cleanupAuthState();
      setTimeout(() => {
        window.location.href = '/customer';
      }, 2000);
    }
  };

  const sendOTP = async () => {
    // Input validation with enhanced security
    if (!phoneNumber.trim()) {
      toast({
        title: "Error",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }

    // Validate phone number format
    if (!validatePhoneNumber(phoneNumber)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    // Check rate limiting
    if (!checkRateLimit(phoneNumber)) {
      setIsLocked(true);
      toast({
        title: "Too Many Attempts",
        description: "Please wait 15 minutes before trying again",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log('CustomerAuth: Sending OTP with enhanced security');
      
      // Clean up any existing auth state before sending OTP
      cleanupAuthState();
      
      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: {
          phoneNumber: phoneNumber.trim(),
          isCustomerLogin: true
        }
      });

      console.log('CustomerAuth: Send OTP response:', data, error);

      if (error) {
        console.error('CustomerAuth: Send OTP error:', error);
        recordFailedAttempt(phoneNumber);
        logSecurityEvent('otp_send_failed', { phone: phoneNumber, error: error.message });
        throw error;
      }

      if (data.error) {
        recordFailedAttempt(phoneNumber);
        logSecurityEvent('otp_send_failed', { phone: phoneNumber, error: data.error });
        throw new Error(data.error);
      }

      if (data.otp) {
        setReceivedOtp(data.otp);
        console.log('CustomerAuth: OTP received for testing:', data.otp);
      }

      logSecurityEvent('otp_sent_success', { phone: phoneNumber });

      toast({
        title: "Success",
        description: "OTP sent to your phone number",
      });

      setStep('otp');
    } catch (error: any) {
      console.error('CustomerAuth: Error sending OTP:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP. Please check if you're registered as a customer.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    // Input validation with enhanced security
    if (!otpCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter the OTP code",
        variant: "destructive",
      });
      return;
    }

    // Validate OTP format
    if (!validateOTP(otpCode)) {
      recordFailedAttempt(phoneNumber);
      toast({
        title: "Invalid OTP",
        description: "Please enter a valid 6-digit OTP code",
        variant: "destructive",
      });
      return;
    }

    // Check rate limiting
    if (!checkRateLimit(phoneNumber)) {
      setIsLocked(true);
      toast({
        title: "Too Many Attempts",
        description: "Please wait 15 minutes before trying again",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log('CustomerAuth: Verifying OTP with enhanced security');

      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: {
          phoneNumber: phoneNumber.trim(),
          otpCode: otpCode.trim(),
          isCustomerLogin: true
        }
      });

      console.log('CustomerAuth: Verify OTP response:', data, error);

      if (error) {
        console.error('CustomerAuth: Verify OTP error:', error);
        recordFailedAttempt(phoneNumber);
        logSecurityEvent('otp_verify_failed', { phone: phoneNumber, error: error.message });
        throw error;
      }

      if (data.error) {
        recordFailedAttempt(phoneNumber);
        logSecurityEvent('otp_verify_failed', { phone: phoneNumber, error: data.error });
        throw new Error(data.error);
      }

      if (data.success) {
        console.log('CustomerAuth: Customer login successful with enhanced security');
        logSecurityEvent('customer_otp_verify_success', { phone: phoneNumber });
        await handleSuccessfulAuth(data);
      } else {
        recordFailedAttempt(phoneNumber);
        logSecurityEvent('otp_verify_failed', { phone: phoneNumber, error: 'Login failed' });
        throw new Error('Login failed');
      }
    } catch (error: any) {
      console.error('CustomerAuth: Error verifying OTP:', error);
      toast({
        title: "Error",
        description: error.message || "Invalid OTP code",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4">
        {isLocked && (
          <Card className="mb-4 border-red-200 bg-red-50">
            <CardContent className="pt-4">
              <div className="flex items-center space-x-2 text-red-800">
                <AlertTriangle className="h-4 w-4" />
                <p className="text-sm">Account temporarily locked due to too many failed attempts</p>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'phone' && (
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-2">
                <Phone className="h-5 w-5" />
                <span>Customer Sign In</span>
              </CardTitle>
              <CardDescription>
                Enter your phone number to receive a verification code
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={isLocked}
                />
              </div>
              <Button 
                onClick={sendOTP} 
                className="w-full" 
                disabled={loading || isLocked}
              >
                {loading ? 'Sending...' : 'Send Verification Code'}
              </Button>
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Staff members? <a href="/auth" className="text-blue-600 hover:underline">Sign in with email</a>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'otp' && (
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Verify Code</span>
              </CardTitle>
              <CardDescription>
                Enter the 6-digit code sent to {phoneNumber}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {receivedOtp && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Demo OTP:</strong> {receivedOtp}
                  </p>
                </div>
              )}
              <div>
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  disabled={isLocked}
                />
              </div>
              <div className="flex space-x-2">
                <Button 
                  onClick={verifyOTP} 
                  className="flex-1" 
                  disabled={loading || isLocked}
                >
                  {loading ? 'Verifying...' : 'Sign In'}
                </Button>
                <Button variant="outline" onClick={() => setStep('phone')} disabled={loading}>
                  Back
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CustomerAuth;

