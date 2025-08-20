
import React from 'react';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getStatusColor = (status: string) => {
    const normalizedStatus = status.toLowerCase().replace('_', ' ');
    
    switch (normalizedStatus) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'customer received': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200'; // Legacy support
      case 'cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      case 'returned': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'payment pending': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'on hold': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'unassigned': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'no employee': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ready for pickup': return 'bg-green-100 text-green-800 border-green-200'; // Legacy support
      case 'other': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDisplayStatus = (status: string) => {
    const normalizedStatus = status.toLowerCase().replace('_', ' ');
    
    switch (normalizedStatus) {
      case 'in progress': return 'IN PROGRESS';
      case 'ready': return 'READY';
      case 'customer received': return 'CUSTOMER RECEIVED';
      case 'completed': return 'CUSTOMER RECEIVED'; // Legacy support - display as new name
      case 'ready for pickup': return 'READY'; // Legacy support - display as new name
      case 'payment pending': return 'PAYMENT PENDING';
      case 'on hold': return 'ON HOLD';
      case 'no employee': return 'NO EMPLOYEE';
      default: return normalizedStatus.toUpperCase();
    }
  };

  return (
    <Badge 
      className={`${getStatusColor(status)} ${className || ''}`}
      variant="outline"
    >
      {getDisplayStatus(status)}
    </Badge>
  );
};
