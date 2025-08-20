
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phone } from 'lucide-react';

interface PhoneNumberStepProps {
  phoneNumber: string;
  setPhoneNumber: (value: string) => void;
  onSendOTP: () => void;
  loading: boolean;
}

export const PhoneNumberStep = ({ phoneNumber, setPhoneNumber, onSendOTP, loading }: PhoneNumberStepProps) => {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center space-x-2">
          <Phone className="h-5 w-5" />
          <span>Enter Phone Number</span>
        </CardTitle>
        <CardDescription>
          We'll send you a verification code to confirm your identity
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
          />
        </div>
        <Button onClick={onSendOTP} className="w-full" disabled={loading}>
          {loading ? 'Sending...' : 'Send Verification Code'}
        </Button>
      </CardContent>
    </Card>
  );
};
