
import React from 'react';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

interface EmployeeHeaderProps {
  firstName?: string;
  onSettingsClick?: () => void;
}

export const EmployeeHeader: React.FC<EmployeeHeaderProps> = ({ 
  firstName, 
  onSettingsClick 
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-blue-600 font-semibold">
            {firstName?.[0] || 'U'}
          </span>
        </div>
        <span className="text-lg font-medium">
          Welcome {firstName || 'User'}!
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onSettingsClick}
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};
