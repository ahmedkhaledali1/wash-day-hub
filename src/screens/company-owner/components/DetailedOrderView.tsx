
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Package, QrCode, Copy, UserPlus } from 'lucide-react';
import { calculateTotals } from './detailed-order/utils/orderUtils';
import { OrderInformationCard } from './detailed-order/OrderInformationCard';
import { EmployeeInformationCard } from './detailed-order/EmployeeInformationCard';
import { CustomerInformationCard } from './detailed-order/CustomerInformationCard';
import { ItemsBreakdownCard } from './detailed-order/ItemsBreakdownCard';
import { PaymentInformationCard } from './detailed-order/PaymentInformationCard';
import { TimelineInformationCard } from './detailed-order/TimelineInformationCard';
import { NotesCard } from './detailed-order/NotesCard';
import { PicturesCard } from './detailed-order/PicturesCard';
import { QRCodeModal } from '@/components/ui/qr-code-modal';
import { CustomerAssignmentModal } from '@/components/ui/customer-assignment-modal';
import { generateOrderUrl, copyToClipboard } from '@/utils/orderUtils';
import { toast } from '@/hooks/use-toast';

interface DetailedOrderViewProps {
  order: any;
  open: boolean;
  onClose: () => void;
  getItemsDisplay: (items: any[]) => string;
}

export const DetailedOrderView: React.FC<DetailedOrderViewProps> = ({
  order,
  open,
  onClose,
  getItemsDisplay
}) => {
  const [showQRModal, setShowQRModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  // Early return if no order data
  if (!order) {
    return null;
  }

  const { subtotal, adjustment, total } = calculateTotals(order);
  const hasCustomer = !!order.customer;

  const handleCopyOrderLink = async () => {
    const orderUrl = generateOrderUrl(order.qr_code_token);
    const success = await copyToClipboard(orderUrl);
    
    if (success) {
      toast({
        title: "Success",
        description: "Order link copied to clipboard",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to copy order link",
        variant: "destructive",
      });
    }
  };

  const handleCustomerAssigned = () => {
    // Refresh the parent component or update the order data
    window.location.reload(); // Simple refresh for now
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Details - {order.order_number || 'N/A'}
              </div>
              <div className="flex items-center gap-2">
                {!hasCustomer && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCustomerModal(true)}
                    className="flex items-center gap-1"
                  >
                    <UserPlus className="h-4 w-4" />
                    Assign Customer
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyOrderLink}
                  className="flex items-center gap-1"
                >
                  <Copy className="h-4 w-4" />
                  Copy Link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQRModal(true)}
                  className="flex items-center gap-1"
                >
                  <QrCode className="h-4 w-4" />
                  QR Code
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[80vh]">
            <div className="space-y-6 p-1">
              <OrderInformationCard order={order} total={total} />
              <EmployeeInformationCard order={order} />
              <CustomerInformationCard order={order} />
              <ItemsBreakdownCard 
                order={order} 
                subtotal={subtotal} 
                adjustment={adjustment} 
                total={total} 
              />
              <PaymentInformationCard order={order} total={total} />
              <TimelineInformationCard order={order} />
              <NotesCard order={order} />
              <PicturesCard order={order} />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* QR Code Modal */}
      <QRCodeModal
        open={showQRModal}
        onClose={() => setShowQRModal(false)}
        orderNumber={order?.order_number || ''}
        qrCodeUrl={generateOrderUrl(order?.qr_code_token || '')}
      />

      {/* Customer Assignment Modal */}
      <CustomerAssignmentModal
        open={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        orderId={order?.id || ''}
        orderNumber={order?.order_number || ''}
        onCustomerAssigned={handleCustomerAssigned}
        onCreateNewCustomer={() => {
          // Handle create new customer - for now just close the modal
          setShowCustomerModal(false);
        }}
      />
    </>
  );
};
