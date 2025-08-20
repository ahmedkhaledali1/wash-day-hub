
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { formatDate } from './utils/orderUtils';

interface TimelineInformationCardProps {
  order: any;
}

export const TimelineInformationCard: React.FC<TimelineInformationCardProps> = ({ order }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Timeline & Dates
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Ready Date</p>
            <p>{formatDate(order.ready_date)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Pickup Date</p>
            <p>{formatDate(order.pickup_date)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Delivery Date</p>
            <p>{formatDate(order.delivery_date)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Order Created</p>
            <p>{formatDate(order.created_at)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
