
import React from 'react';

interface ServiceHeaderProps {
  selectedService: string;
  services: any[];
}

export const ServiceHeader: React.FC<ServiceHeaderProps> = ({ selectedService, services }) => {
  const getServiceDisplayName = (serviceId: string) => {
    const service = services.find(s => s.slug === serviceId);
    return service ? service.name : serviceId;
  };

  return (
    <div className="px-4 mb-4 flex-shrink-0">
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        {getServiceDisplayName(selectedService)}
      </h2>
      <p className="text-sm text-gray-500">
        Select items for {getServiceDisplayName(selectedService).toLowerCase()}
      </p>
    </div>
  );
};
