
import React from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { StatusBadge } from '@/components/ui/status-badge';
import { StatusSelector, StatusSelection } from '@/components/ui/status-selector';

interface StatusDropdownProps {
  status: string;
  onStatusUpdate: (statusSelection: StatusSelection) => void;
}

export const StatusDropdown: React.FC<StatusDropdownProps> = ({
  status,
  onStatusUpdate
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="cursor-pointer">
          <StatusBadge 
            status={status} 
            className="hover:opacity-80 transition-opacity text-xs" 
          />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-4 bg-white border shadow-lg z-50">
        <StatusSelector
          onChange={onStatusUpdate}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
