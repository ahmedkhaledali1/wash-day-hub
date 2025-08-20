
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield } from 'lucide-react';

interface OTPVerificationStepProps {
  phoneNumber: string;
  otpCode: string;
  setOtpCode: (value: string) => void;
  receivedOtp: string;
  onVerifyOTP: () => void;
  onBack: () => void;
  loading: boolean;
}

export const OTPVerificationStep = ({ 
  phoneNumber, 
  otpCode, 
  setOtpCode, 
  receivedOtp, 
  onVerifyOTP, 
  onBack, 
  loading 
}: OTPVerificationStepProps) => {
  return (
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
          />
        </div>
        <div className="flex space-x-2">
          <Button onClick={onVerifyOTP} className="flex-1" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Code'}
          </Button>
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
