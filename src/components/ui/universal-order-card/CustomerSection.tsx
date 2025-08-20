
import React from 'react';
import { UserPlus, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getShortOrderNumber } from './utils';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  email?: string;
}

interface CustomerSectionProps {
  customer: Customer | null;
  orderNumber: string;
  onCustomerClick: (e: React.MouseEvent) => void;
  onAssignCustomer?: (e: React.MouseEvent) => void;
  onShowQRCode?: (e: React.MouseEvent) => void;
  showActions: boolean;
}

export const CustomerSection: React.FC<CustomerSectionProps> = ({
  customer,
  orderNumber,
  onCustomerClick,
  onAssignCustomer,
  onShowQRCode,
  showActions
}) => {
  return (
    <div className="mb-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {customer ? (
          <button
            onClick={onCustomerClick}
            className="font-medium text-sm text-primary hover:text-primary/80 hover:underline transition-colors"
          >
            {customer.first_name} {customer.last_name}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            {showActions && onAssignCustomer && (
              <Button
                variant="outline"
                size="sm"
                onClick={onAssignCustomer}
                className="h-6 px-2 py-0 text-xs"
              >
                <UserPlus className="h-3 w-3 mr-1" />
                Assign
              </Button>
            )}
            
            {/* QR Code Button - Right of Assign Button */}
            {showActions && onShowQRCode && (
              <button
                onClick={onShowQRCode}
                className="w-6 h-6 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors"
                title="Show QR Code"
              >
                <QrCode className="h-3 w-3 text-white" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Order Number */}
      <Badge variant="secondary" className="text-xs">
        {getShortOrderNumber(orderNumber)}
      </Badge>
    </div>
  );
};
