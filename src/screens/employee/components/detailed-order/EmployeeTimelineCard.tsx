
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar, CheckCircle, Truck } from 'lucide-react';

interface EmployeeTimelineCardProps {
  timeline: {
    created_at: string;
    ready_date: string | null;
    pickup_date: string | null;
    delivery_date: string | null;
  };
}

export const EmployeeTimelineCard: React.FC<EmployeeTimelineCardProps> = ({ timeline }) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const timelineEvents = [
    {
      label: 'Created',
      date: timeline.created_at,
      icon: Calendar,
      completed: true
    },
    {
      label: 'Ready',
      date: timeline.ready_date,
      icon: CheckCircle,
      completed: !!timeline.ready_date
    },
    {
      label: 'Pickup',
      date: timeline.pickup_date,
      icon: Clock,
      completed: !!timeline.pickup_date
    },
    {
      label: 'Delivery',
      date: timeline.delivery_date,
      icon: Truck,
      completed: !!timeline.delivery_date
    }
  ].filter(event => event.date); // Only show events with dates

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5" />
          Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {timelineEvents.map((event, index) => {
            const Icon = event.icon;
            return (
              <div key={event.label} className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${event.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="font-medium text-sm">{event.label}</p>
                    <p className="text-sm text-gray-600">{formatDate(event.date)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
