
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon, Package, Clock, CheckCircle } from 'lucide-react';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface DateRange {
  from: Date;
  to: Date;
  label: string;
}

interface AnalyticsData {
  totalOrders: number;
  readyForPickup: number;
  inProgress: number;
  completed: number;
}

export const DateFilteredAnalytics: React.FC = () => {
  const { profile } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalOrders: 0,
    readyForPickup: 0,
    inProgress: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfDay(new Date()),
    to: endOfDay(new Date()),
    label: 'Today'
  });
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const presetRanges = [
    {
      label: 'Today',
      from: startOfDay(new Date()),
      to: endOfDay(new Date())
    },
    {
      label: 'Yesterday',
      from: startOfDay(new Date(Date.now() - 24 * 60 * 60 * 1000)),
      to: endOfDay(new Date(Date.now() - 24 * 60 * 60 * 1000))
    },
    {
      label: 'This Week',
      from: startOfWeek(new Date()),
      to: endOfWeek(new Date())
    },
    {
      label: 'This Month',
      from: startOfMonth(new Date()),
      to: endOfMonth(new Date())
    }
  ];

  const fetchAnalytics = async () => {
    if (!profile?.company_id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('status')
        .eq('company_id', profile.company_id)
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString());

      if (error) throw error;

      const analyticsData: AnalyticsData = {
        totalOrders: data?.length || 0,
        readyForPickup: data?.filter(order => {
          const status = order.status?.toLowerCase();
          return status === 'ready_for_pickup' || status === 'ready';
        }).length || 0,
        inProgress: data?.filter(order => order.status?.toLowerCase() === 'in_progress').length || 0,
        completed: data?.filter(order => {
          const status = order.status?.toLowerCase();
          return status === 'completed' || status === 'customer_received' || status === 'customer received';
        }).length || 0
      };

      setAnalytics(analyticsData);
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.company_id) {
      fetchAnalytics();
    }
  }, [profile, dateRange]);

  const handlePresetSelect = (preset: { label: string; from: Date; to: Date }) => {
    setDateRange(preset);
    setIsPopoverOpen(false);
  };

  const handleCustomDateSelect = (field: 'from' | 'to', date: Date | undefined) => {
    if (!date) return;
    
    const newRange = {
      ...dateRange,
      [field]: field === 'from' ? startOfDay(date) : endOfDay(date),
      label: 'Custom Range'
    };
    setDateRange(newRange);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const analyticsCards = [
    {
      title: 'Total Orders',
      value: analytics.totalOrders,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Ready for Pickup',
      value: analytics.readyForPickup,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'In Progress',
      value: analytics.inProgress,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Completed',
      value: analytics.completed,
      icon: CheckCircle,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {dateRange.label} Orders
        </h2>
        
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <CalendarIcon className="h-4 w-4 mr-2" />
              {dateRange.label === 'Custom Range' 
                ? `${format(dateRange.from, 'MMM dd')} - ${format(dateRange.to, 'MMM dd')}`
                : dateRange.label
              }
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="end">
            <div className="p-4 space-y-4">
              {/* Preset Buttons */}
              <div className="grid grid-cols-2 gap-2">
                {presetRanges.map((preset) => (
                  <Button
                    key={preset.label}
                    variant={dateRange.label === preset.label ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handlePresetSelect(preset)}
                    className="justify-start"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
              
              {/* Custom Date Range */}
              <div className="space-y-3">
                <div className="text-sm font-medium">Custom Range</div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">From</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          {format(dateRange.from, 'MMM dd, yyyy')}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateRange.from}
                          onSelect={(date) => handleCustomDateSelect('from', date)}
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">To</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          {format(dateRange.to, 'MMM dd, yyyy')}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateRange.to}
                          onSelect={(date) => handleCustomDateSelect('to', date)}
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={() => setIsPopoverOpen(false)}
                className="w-full"
              >
                Apply
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {analyticsCards.map((card, index) => (
          <Card key={index} className={`${card.bgColor} border-0`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
