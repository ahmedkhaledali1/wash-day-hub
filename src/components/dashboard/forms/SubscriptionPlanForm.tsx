
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Check } from 'lucide-react';
import { CompanyFormData } from '@/types/company';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
}

interface SubscriptionPlanFormProps {
  form: UseFormReturn<CompanyFormData>;
  plans: SubscriptionPlan[];
  isLoading: boolean;
}

const SubscriptionPlanForm = ({ form, plans, isLoading }: SubscriptionPlanFormProps) => {
  const watchedPlanId = form.watch('subscription_plan_id');
  const watchedBillingPeriod = form.watch('billing_period');
  
  const selectedPlan = plans.find(plan => plan.id === watchedPlanId);
  
  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  
  const getDisplayPrice = () => {
    if (!selectedPlan) return '$0.00';
    return watchedBillingPeriod === 'monthly' 
      ? formatPrice(selectedPlan.monthly_price)
      : formatPrice(selectedPlan.annual_price);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Subscription Plan</span>
          </CardTitle>
          <CardDescription>Loading subscription plans...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CreditCard className="h-5 w-5" />
          <span>Subscription Plan</span>
        </CardTitle>
        <CardDescription>
          Choose a subscription plan for the company
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <FormField
          control={form.control}
          name="subscription_plan_id"
          rules={{ required: "Please select a subscription plan" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subscription Plan *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a plan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{plan.name}</span>
                        <div className="flex gap-2 ml-4">
                          <Badge variant="outline">{formatPrice(plan.monthly_price)}/mo</Badge>
                          <Badge variant="outline">{formatPrice(plan.annual_price)}/yr</Badge>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="billing_period"
          rules={{ required: "Please select a billing period" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Billing Period *</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="monthly" id="monthly" />
                    <label htmlFor="monthly" className="flex-1 cursor-pointer">
                      <div className="flex justify-between items-center">
                        <span>Monthly</span>
                        {selectedPlan && (
                          <Badge>{formatPrice(selectedPlan.monthly_price)}/month</Badge>
                        )}
                      </div>
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="annual" id="annual" />
                    <label htmlFor="annual" className="flex-1 cursor-pointer">
                      <div className="flex justify-between items-center">
                        <span>Annual</span>
                        {selectedPlan && (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              Save {Math.round((1 - (selectedPlan.annual_price / 12) / selectedPlan.monthly_price) * 100)}%
                            </Badge>
                            <Badge>{formatPrice(selectedPlan.annual_price)}/year</Badge>
                          </div>
                        )}
                      </div>
                    </label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {selectedPlan && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Selected Plan: {selectedPlan.name}</h4>
            <p className="text-sm text-gray-600 mb-3">{selectedPlan.description}</p>
            <div className="mb-3">
              <span className="text-lg font-bold text-green-600">{getDisplayPrice()}</span>
              <span className="text-sm text-gray-500 ml-1">
                / {watchedBillingPeriod}
              </span>
            </div>
            <div>
              <p className="font-medium mb-2">Features included:</p>
              <ul className="space-y-1">
                {selectedPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <Check className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SubscriptionPlanForm;
