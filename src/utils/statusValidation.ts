
export interface ValidationResult {
  isValid: boolean;
  missingRequirements: string[];
  scenario: 'direct_change' | 'payment_only' | 'customer_only' | 'both_required';
  hasCustomer: boolean;
  hasFullPayment: boolean;
}

export interface OrderValidationData {
  id: string;
  customer_id: string | null;
  total_amount: number;
  amount_received: number | null;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

export const validateOrderForCompletion = (order: OrderValidationData): ValidationResult => {
  const missingRequirements: string[] = [];
  
  // Check if customer is assigned
  const hasCustomer = !!(order.customer_id && order.customer);
  
  // Check if payment is fully settled
  const amountReceived = order.amount_received || 0;
  const totalAmount = order.total_amount || 0;
  const hasFullPayment = amountReceived >= totalAmount;
  
  if (!hasCustomer) {
    missingRequirements.push('Customer must be assigned');
  }
  
  if (!hasFullPayment) {
    const remainingAmount = totalAmount - amountReceived;
    missingRequirements.push(`Payment must be settled (${remainingAmount.toFixed(2)} remaining)`);
  }

  // Determine scenario
  let scenario: ValidationResult['scenario'] = 'direct_change';
  
  if (hasCustomer && hasFullPayment) {
    scenario = 'direct_change'; // Scenario 1
  } else if (hasCustomer && !hasFullPayment) {
    scenario = 'payment_only'; // Scenario 2
  } else if (!hasCustomer && hasFullPayment) {
    scenario = 'customer_only'; // Scenario 3
  } else {
    scenario = 'both_required'; // Scenario 4
  }

  return {
    isValid: missingRequirements.length === 0,
    missingRequirements,
    scenario,
    hasCustomer,
    hasFullPayment
  };
};

export const getStatusRequiresValidation = (status: string): boolean => {
  const normalizedStatus = status.toLowerCase();
  return normalizedStatus === 'cancelled' || 
         normalizedStatus === 'canceled' ||
         normalizedStatus === 'customer_received' ||
         normalizedStatus === 'customer received';
};
