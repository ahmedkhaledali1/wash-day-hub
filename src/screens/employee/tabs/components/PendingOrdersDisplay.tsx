
import React from 'react';
import { UniversalOrderCard } from '@/components/ui/universal-order-card';
import { StatusSelection } from '@/components/ui/status-selector';
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious,
  PaginationEllipsis
} from '@/components/ui/pagination';

interface Order {
  id: string;
  order_number: string;
  items: any[];
  total_amount: number;
  status: string;
  created_at: string;
  pickup_date: string | null;
  delivery_date: string | null;
  ready_date: string | null;
  payment_method: string | null;
  payment_timing: string | null;
  amount_received: number | null;
  customer_id: string | null;
  notes: string | null;
  employee_notes: string | null;
  pictures_urls: string[] | null;
  qr_code_token: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    email?: string;
  } | null;
}

interface PendingOrdersDisplayProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, statusSelection: StatusSelection) => void;
  onOrderClick: (order: Order) => void;
  onCustomerClick: (customerId: string) => void;
  onAssignCustomer: (orderId: string) => void;
  onReceivePayment: (orderId: string) => void;
  onShowQRCode: (orderId: string) => void;
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  ordersPerPage: number;
  onPageChange: (page: number) => void;
}

export const PendingOrdersDisplay: React.FC<PendingOrdersDisplayProps> = ({
  orders,
  onUpdateStatus,
  onOrderClick,
  onCustomerClick,
  onAssignCustomer,
  onReceivePayment,
  onShowQRCode,
  currentPage,
  totalPages,
  totalOrders,
  ordersPerPage,
  onPageChange
}) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">No pending orders found</p>
        <p className="text-muted-foreground text-sm mt-2">Try adjusting your search or filters</p>
      </div>
    );
  }


  const generatePageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="space-y-4">
      {/* Orders List */}
      <div className="space-y-3">
        {orders.map((order) => (
          <UniversalOrderCard
            key={order.id}
            order={order}
            onUpdateStatus={onUpdateStatus}
            onOrderClick={onOrderClick}
            onCustomerClick={onCustomerClick}
            onAssignCustomer={onAssignCustomer}
            onReceivePayment={onReceivePayment}
            onShowQRCode={onShowQRCode}
            showActions={true}
          />
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <Pagination className="mt-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              />
            </PaginationItem>
            
            {generatePageNumbers().map((page, index) => (
              <PaginationItem key={index}>
                {page === 'ellipsis' ? (
                  <PaginationEllipsis />
                ) : (
                  <PaginationLink
                    onClick={() => onPageChange(page as number)}
                    isActive={currentPage === page}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                )}
              </PaginationItem>
            ))}
            
            <PaginationItem>
              <PaginationNext
                onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};
