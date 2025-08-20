
import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { DateRange } from '../FinancialManagement';

interface DateRangeFilterProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
}

export const DateRangeFilter = ({ dateRange, onDateRangeChange }: DateRangeFilterProps) => {
  const presetRanges = [
    {
      label: 'Today',
      from: new Date(new Date().setHours(0, 0, 0, 0)),
      to: new Date(new Date().setHours(23, 59, 59, 999))
    },
    {
      label: 'This Week',
      from: new Date(new Date().setDate(new Date().getDate() - new Date().getDay())),
      to: new Date()
    },
    {
      label: 'This Month',
      from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      to: new Date()
    },
    {
      label: 'Last 30 Days',
      from: new Date(new Date().setDate(new Date().getDate() - 30)),
      to: new Date()
    }
  ];

  return (
    <div className="flex items-center space-x-2">
      <div className="flex space-x-1">
        {presetRanges.map((preset) => (
          <Button
            key={preset.label}
            variant={dateRange.label === preset.label ? 'default' : 'outline'}
            size="sm"
            onClick={() => onDateRangeChange(preset)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Custom Range
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <div className="p-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">From</label>
                <Calendar
                  mode="single"
                  selected={dateRange.from}
                  onSelect={(date) => {
                    if (date) {
                      onDateRangeChange({
                        from: date,
                        to: dateRange.to,
                        label: 'Custom'
                      });
                    }
                  }}
                />
              </div>
              <div>
                <label className="text-sm font-medium">To</label>
                <Calendar
                  mode="single"
                  selected={dateRange.to}
                  onSelect={(date) => {
                    if (date) {
                      onDateRangeChange({
                        from: dateRange.from,
                        to: date,
                        label: 'Custom'
                      });
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <div className="text-sm text-muted-foreground">
        {format(dateRange.from, 'MMM dd')} - {format(dateRange.to, 'MMM dd, yyyy')}
      </div>
    </div>
  );
};
