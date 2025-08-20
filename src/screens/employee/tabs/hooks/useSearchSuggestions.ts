import { useMemo } from 'react';
import { SearchSuggestion, SearchSuggestionGroup } from '../types/searchTypes';
import { getShortOrderNumber } from '@/components/ui/universal-order-card/utils';

export const useSearchSuggestions = (orders: any[], searchTerm: string) => {
  const suggestions = useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) {
      return [];
    }

    const searchLower = searchTerm.toLowerCase();
    const allSuggestions: SearchSuggestion[] = [];
    const seenValues = new Set<string>();

    // Extract customer suggestions
    orders.forEach(order => {
      if (order.customer) {
        const fullName = `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim();
        if (fullName && fullName.toLowerCase().includes(searchLower) && !seenValues.has(fullName.toLowerCase())) {
          seenValues.add(fullName.toLowerCase());
          allSuggestions.push({
            id: `customer-${order.customer.id}-${order.id}`,
            type: 'customer',
            label: fullName,
            value: fullName,
            metadata: {
              customerName: fullName,
              orderId: order.id
            }
          });
        }
      }
    });

    // Extract phone number suggestions
    orders.forEach(order => {
      if (order.customer?.phone_number || order.customer?.phone) {
        const phoneNumber = order.customer.phone_number || order.customer.phone;
        if (phoneNumber && phoneNumber.toLowerCase().includes(searchLower) && !seenValues.has(phoneNumber.toLowerCase())) {
          seenValues.add(phoneNumber.toLowerCase());
          const customerName = order.customer ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() : '';
          allSuggestions.push({
            id: `phone-${phoneNumber}-${order.id}`,
            type: 'phone_number',
            label: customerName ? `${phoneNumber} (${customerName})` : phoneNumber,
            value: phoneNumber,
            metadata: {
              phoneNumber,
              customerName: customerName || undefined,
              orderId: order.id
            }
          });
        }
      }
    });

    // Extract order number suggestions
    orders.forEach(order => {
      if (order.order_number && order.order_number.toLowerCase().includes(searchLower) && !seenValues.has(order.order_number.toLowerCase())) {
        seenValues.add(order.order_number.toLowerCase());
        const displayNumber = getShortOrderNumber(order.order_number);
        allSuggestions.push({
          id: `order-${order.order_number}-${order.id}`,
          type: 'order_number',
          label: displayNumber,
          value: order.order_number,
          metadata: {
            orderNumber: order.order_number,
            orderId: order.id
          }
        });
      }
    });

    // Group suggestions by type and limit each group
    const grouped: SearchSuggestionGroup[] = [];
    
    const customerSuggestions = allSuggestions.filter(s => s.type === 'customer').slice(0, 5);
    if (customerSuggestions.length > 0) {
      grouped.push({
        type: 'customer',
        label: 'Customers',
        suggestions: customerSuggestions
      });
    }

    const orderSuggestions = allSuggestions.filter(s => s.type === 'order_number').slice(0, 5);
    if (orderSuggestions.length > 0) {
      grouped.push({
        type: 'order_number',
        label: 'Order Numbers',
        suggestions: orderSuggestions
      });
    }

    const phoneSuggestions = allSuggestions.filter(s => s.type === 'phone_number').slice(0, 5);
    if (phoneSuggestions.length > 0) {
      grouped.push({
        type: 'phone_number',
        label: 'Phone Numbers',
        suggestions: phoneSuggestions
      });
    }

    return grouped;
  }, [orders, searchTerm]);

  return suggestions;
};