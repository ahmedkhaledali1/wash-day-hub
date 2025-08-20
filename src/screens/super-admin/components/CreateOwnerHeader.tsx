
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface CreateOwnerHeaderProps {
  onBack: () => void;
}

export const CreateOwnerHeader = ({ onBack }: CreateOwnerHeaderProps) => {
  return (
    <div className="flex items-center space-x-4">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>
      <div>
        <h1 className="text-2xl font-bold">Create Company Owner</h1>
        <p className="text-gray-600">Create a new company owner account and assign them to a company</p>
      </div>
    </div>
  );
};
