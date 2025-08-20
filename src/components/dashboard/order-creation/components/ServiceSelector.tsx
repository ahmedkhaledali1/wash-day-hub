
import React from 'react';
import { Button } from '@/components/ui/button';

interface ServiceSelectorProps {
  selectedService: string;
  onServiceChange: (serviceId: string) => void;
  services: any[];
}

export const ServiceSelector: React.FC<ServiceSelectorProps> = ({ 
  selectedService, 
  onServiceChange,
  services 
}) => {
  return (
    <div className="px-4 mb-6 flex-shrink-0">
      <h3 className="font-semibold mb-3 text-gray-900">Select Service</h3>
      <div className="flex space-x-3 overflow-x-auto pb-2">
        {services.map((service) => (
          <Button
            key={service.slug}
            variant="outline"
            onClick={() => onServiceChange(service.slug)}
            className={`whitespace-nowrap text-sm px-4 py-2 rounded-full border transition-all ${
              selectedService === service.slug 
                ? 'bg-gray-900 text-white border-gray-900 hover:bg-gray-800' 
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {service.name}
          </Button>
        ))}
      </div>
      {services.length === 0 && (
        <div className="text-sm text-gray-500 mt-2">
          No active services found. Please add services in Service Management.
        </div>
      )}
    </div>
  );
};
