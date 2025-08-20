
export const getPaymentStatus = (amountReceived: number | null, totalAmount: number) => {
  const amountPaid = amountReceived || 0;
  
  if (amountPaid >= totalAmount) return 'paid';
  if (amountPaid > 0) return 'partially_paid';
  return 'unpaid';
};

export const getShortOrderNumber = (orderNumber: string) => {
  // Extract just the last part after the last dash
  const parts = orderNumber.split('-');
  const lastPart = parts.length > 1 ? parts[parts.length - 1] : orderNumber;
  
  // Convert to integer to remove leading zeros, then back to string
  const numericPart = parseInt(lastPart, 10);
  return `#${numericPart}`;
};

export const formatShortDate = (dateString: string | null) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric'
  });
};
