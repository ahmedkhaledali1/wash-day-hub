
export const formatCurrency = (amount: number | null) => {
  return amount ? `$${amount.toFixed(2)}` : '$0.00';
};

export const formatDate = (dateString: string | null) => {
  if (!dateString) return 'Not specified';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getPaymentMethodDisplay = (order: any) => {
  if (order.payment_timing === 'pay_later') {
    return 'Pay Later';
  } else if (order.payment_timing === 'pay_now' && order.payment_method) {
    const methodNames = {
      'cash': 'Cash',
      'card': 'Card', 
      'online': 'Online'
    };
    return methodNames[order.payment_method as keyof typeof methodNames] || order.payment_method;
  }
  return 'Not specified';
};

export const calculateTotals = (order: any) => {
  if (!order || !Array.isArray(order.items)) return { subtotal: 0, adjustment: 0, total: 0 };
  
  const subtotal = order.items.reduce((sum: number, item: any) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  const adjustment = order.adjustment_amount || 0;
  const total = subtotal + adjustment;
  
  return { subtotal, adjustment, total };
};
