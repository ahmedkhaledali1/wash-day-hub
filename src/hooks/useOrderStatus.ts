
import { useState } from 'react';
import { StatusSelection } from '@/components/ui/status-selector';

export const useOrderStatus = (initialStatus?: StatusSelection) => {
  const [status, setStatus] = useState<StatusSelection | null>(initialStatus || null);

  const updateStatus = (newStatus: StatusSelection) => {
    setStatus(newStatus);
  };

  const resetStatus = () => {
    setStatus(null);
  };

  const isValidStatus = () => {
    if (!status) return false;
    
    // Must have primary status
    if (!status.primaryStatus) return false;
    
    // If primary is "Other", must have sub-status
    if (status.primaryStatus === 'Other' && !status.subStatus) return false;
    
    return true;
  };

  const getDisplayStatus = () => {
    if (!status) return '';
    return status.displayStatus;
  };

  const getStatusForDatabase = () => {
    if (!status) return '';
    return status.primaryStatus === 'Other' ? status.subStatus : status.primaryStatus;
  };

  return {
    status,
    updateStatus,
    resetStatus,
    isValidStatus,
    getDisplayStatus,
    getStatusForDatabase
  };
};
