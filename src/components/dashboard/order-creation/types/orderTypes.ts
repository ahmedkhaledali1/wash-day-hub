
export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  service: string;
}

export interface SelectItemsStepProps {
  orderData: {
    items: OrderItem[];
  };
  updateOrderData: (updates: any) => void;
  onNext: () => void;
  onBack: () => void;
  stepNumber?: number;
  totalSteps?: number;
}
