
import React from 'react';
import EnhancedSubscriptionPlanEditor from './EnhancedSubscriptionPlanEditor';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
  display_order: number;
  max_orders?: number;
  max_customers?: number;
}

interface SubscriptionPlanEditorProps {
  plans: SubscriptionPlan[];
  onRefresh: () => void;
  isLoading?: boolean;
}

const SubscriptionPlanEditor = ({ plans, onRefresh, isLoading }: SubscriptionPlanEditorProps) => {
  return (
    <EnhancedSubscriptionPlanEditor 
      plans={plans} 
      onRefresh={onRefresh}
      isLoading={isLoading}
    />
  );
};

export default SubscriptionPlanEditor;
