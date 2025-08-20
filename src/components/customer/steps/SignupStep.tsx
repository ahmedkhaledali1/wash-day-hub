
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User } from 'lucide-react';
import { CustomerData } from '../hooks/useCustomerOnboarding';

interface SignupStepProps {
  customerData: CustomerData;
  setCustomerData: (data: CustomerData) => void;
  onCompleteSignup: () => void;
  loading: boolean;
}

export const SignupStep = ({ customerData, setCustomerData, onCompleteSignup, loading }: SignupStepProps) => {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center space-x-2">
          <User className="h-5 w-5" />
          <span>Complete Your Profile</span>
        </CardTitle>
        <CardDescription>
          Just a few more details to get you started
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={customerData.firstName}
              onChange={(e) => setCustomerData({
                ...customerData,
                firstName: e.target.value
              })}
              required
            />
          </div>
          <div>
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={customerData.lastName}
              onChange={(e) => setCustomerData({
                ...customerData,
                lastName: e.target.value
              })}
              required
            />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Email (Optional)</Label>
          <Input
            id="email"
            type="email"
            value={customerData.email}
            onChange={(e) => setCustomerData({
              ...customerData,
              email: e.target.value
            })}
          />
        </div>
        <Button onClick={onCompleteSignup} className="w-full" disabled={loading}>
          {loading ? 'Creating Account...' : 'Complete Signup'}
        </Button>
      </CardContent>
    </Card>
  );
};
