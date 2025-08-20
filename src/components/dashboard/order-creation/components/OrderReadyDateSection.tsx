
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { getCurrentJordanDate, getJordanTime } from '@/lib/timezone';

interface OrderReadyDateSectionProps {
  readyDate: Date | null;
  onDateChange: (date: Date) => void;
}

export const OrderReadyDateSection: React.FC<OrderReadyDateSectionProps> = ({
  readyDate,
  onDateChange
}) => {
  const currentJordanDate = getCurrentJordanDate();
  const [selectedDate, setSelectedDate] = useState<number | null>(
    readyDate ? readyDate.getDate() : currentJordanDate.getDate()
  );

  // Set today's date as default when component mounts
  useEffect(() => {
    if (!readyDate) {
      const today = getCurrentJordanDate();
      setSelectedDate(today.getDate());
      onDateChange(today);
    }
  }, [readyDate, onDateChange]);

  const handleDateSelect = (day: number) => {
    // Check if the selected date is in the past
    const selectedDate = new Date(currentJordanDate.getFullYear(), currentJordanDate.getMonth(), day);
    const today = getCurrentJordanDate();
    
    // Reset time to start of day for accurate comparison
    const selectedDateStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    if (selectedDateStart < todayStart) {
      return; // Don't allow selection of past dates
    }

    setSelectedDate(day);
    const jordanTime = getJordanTime(selectedDate);
    onDateChange(jordanTime);
  };

  const handleDateNavigation = (direction: 'prev' | 'next') => {
    // Mock function for date navigation
    console.log(`Date navigation: ${direction}`);
  };

  const isDateDisabled = (day: number) => {
    const dateToCheck = new Date(currentJordanDate.getFullYear(), currentJordanDate.getMonth(), day);
    const today = getCurrentJordanDate();
    
    // Reset time to start of day for accurate comparison
    const dateToCheckStart = new Date(dateToCheck.getFullYear(), dateToCheck.getMonth(), dateToCheck.getDate());
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    return dateToCheckStart < todayStart;
  };

  return (
    <div>
      <h3 className="font-semibold text-lg mb-4 text-gray-900">Order Ready</h3>
      
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleDateNavigation('prev')}
            className="h-8 w-8 hover:bg-gray-100"
          >
            ‹
          </Button>
          <h4 className="font-semibold text-gray-900">
            {currentJordanDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'Asia/Amman' })}
          </h4>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => handleDateNavigation('next')}
            className="h-8 w-8 hover:bg-gray-100"
          >
            ›
          </Button>
        </div>
        
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-sm mb-4">
          <div className="font-medium text-gray-500 py-2">S</div>
          <div className="font-medium text-gray-500 py-2">M</div>
          <div className="font-medium text-gray-500 py-2">T</div>
          <div className="font-medium text-gray-500 py-2">W</div>
          <div className="font-medium text-gray-500 py-2">T</div>
          <div className="font-medium text-gray-500 py-2">F</div>
          <div className="font-medium text-gray-500 py-2">S</div>
          
          {Array.from({ length: 31 }, (_, i) => {
            const day = i + 1;
            const isToday = day === currentJordanDate.getDate();
            const isDisabled = isDateDisabled(day);
            const isSelected = selectedDate === day;
            
            return (
              <Button
                key={day}
                variant={isSelected ? "default" : "ghost"}
                size="sm"
                disabled={isDisabled}
                className={`h-10 w-10 text-sm font-medium ${
                  isSelected
                    ? 'bg-gray-900 text-white hover:bg-gray-800 rounded-full' 
                    : isToday && !isDisabled
                    ? 'text-blue-600 hover:bg-blue-50 rounded-full font-semibold'
                    : isDisabled
                    ? 'text-gray-300 cursor-not-allowed rounded-full'
                    : 'text-gray-700 hover:bg-gray-100 rounded-full'
                }`}
                onClick={() => handleDateSelect(day)}
              >
                {day}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="font-semibold text-gray-900">Ready Date</h4>
        {readyDate && (
          <p className="text-sm text-gray-600 mt-1">
            {readyDate.toLocaleDateString('en-US', { 
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'Asia/Amman'
            })}
          </p>
        )}
      </div>
    </div>
  );
};
