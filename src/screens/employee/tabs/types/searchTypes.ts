export interface SearchSuggestion {
  id: string;
  type: 'customer' | 'order_number' | 'phone_number';
  label: string;
  value: string;
  metadata?: {
    customerName?: string;
    phoneNumber?: string;
    orderNumber?: string;
    orderId?: string;
  };
}

export interface SearchSuggestionGroup {
  type: 'customer' | 'order_number' | 'phone_number';
  label: string;
  suggestions: SearchSuggestion[];
}

export interface EnhancedSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  orders: any[];
  placeholder?: string;
  className?: string;
}