
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Order } from '../hooks/useCustomerOnboarding';

interface SuccessStepProps {
  order: Order;
  phoneNumber: string;
}

export const SuccessStep = ({ order, phoneNumber }: SuccessStepProps) => {
  const navigate = useNavigate();

  // Immediately redirect to customer dashboard - no delay
  useEffect(() => {
    console.log('SuccessStep: Immediately redirecting to customer dashboard');
    window.location.href = '/customer';
  }, []);

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-green-600">Redirecting...</CardTitle>
        <CardDescription>
          Taking you to your dashboard
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
        <p className="text-sm text-gray-600 mt-4">
          Redirecting to your customer dashboard...
        </p>
      </CardContent>
    </Card>
  );
};
