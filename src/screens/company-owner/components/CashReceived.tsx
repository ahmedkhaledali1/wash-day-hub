
import React from 'react';
import { DateRange } from '../FinancialManagement';
import { CashReceivedAnalytics } from './CashReceivedAnalytics';

interface CashReceivedProps {
  dateRange: DateRange;
}

const CashReceived = ({ dateRange }: CashReceivedProps) => {
  return <CashReceivedAnalytics dateRange={dateRange} />;
};

export default CashReceived;
