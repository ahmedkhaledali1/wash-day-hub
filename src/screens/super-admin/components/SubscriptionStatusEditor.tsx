
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, XCircle, Pause } from 'lucide-react';

interface SubscriptionStatusEditorProps {
  currentStatus: string;
  onStatusChange: (newStatus: string) => void;
  disabled?: boolean;
}

const SubscriptionStatusEditor = ({ 
  currentStatus, 
  onStatusChange, 
  disabled = false 
}: SubscriptionStatusEditorProps) => {
  const statusOptions = [
    { value: 'active', label: 'Active', icon: CheckCircle, color: 'bg-green-100 text-green-800' },
    { value: 'suspended', label: 'Suspended', icon: Pause, color: 'bg-yellow-100 text-yellow-800' },
    { value: 'expired', label: 'Expired', icon: AlertCircle, color: 'bg-red-100 text-red-800' },
    { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'bg-gray-100 text-gray-800' }
  ];

  const getCurrentStatusInfo = () => {
    return statusOptions.find(option => option.value === currentStatus) || statusOptions[0];
  };

  const currentStatusInfo = getCurrentStatusInfo();

  return (
    <Select value={currentStatus} onValueChange={onStatusChange} disabled={disabled}>
      <SelectTrigger className="w-32">
        <SelectValue>
          <Badge className={currentStatusInfo.color}>
            <currentStatusInfo.icon className="h-3 w-3 mr-1" />
            {currentStatusInfo.label}
          </Badge>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {statusOptions.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            <div className="flex items-center gap-2">
              <status.icon className="h-3 w-3" />
              {status.label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SubscriptionStatusEditor;
