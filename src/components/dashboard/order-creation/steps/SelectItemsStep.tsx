
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { SelectItemsStepProps } from '../types/orderTypes';
import { SearchBar } from '../components/SearchBar';
import { ServiceSelector } from '../components/ServiceSelector';
import { ServiceHeader } from '../components/ServiceHeader';
import { ItemsList } from '../components/ItemsList';
import { useItemManagement } from '../hooks/useItemManagement';
import { useCompanyServices } from '../hooks/useCompanyServices';

export const SelectItemsStep: React.FC<SelectItemsStepProps> = ({
  orderData,
  updateOrderData,
  onNext,
  onBack,
  stepNumber = 1,
  totalSteps = 6
}) => {
  const { services, serviceItems, loading } = useCompanyServices();
  const [searchTerm, setSearchTerm] = useState('');

  // Set default service to the first active service
  const [selectedService, setSelectedService] = useState(() => {
    return '';
  });

  const { updateItemQuantity, totalItems, totalPrice } = useItemManagement(
    orderData,
    updateOrderData,
    selectedService,
    serviceItems // Pass serviceItems to the hook
  );

  // Update selected service when services are loaded
  React.useEffect(() => {
    if (services.length > 0 && !selectedService) {
      setSelectedService(services[0].slug);
    }
  }, [services, selectedService]);

  const handleNext = () => {
    if (totalItems > 0) {
      onNext();
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="h-screen bg-white flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="icon" onClick={onBack} className="p-0 h-auto">
              <ArrowLeft className="h-6 w-6 text-gray-700" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Select your Items</h1>
          </div>
          
          {/* Progress dots */}
          <div className="flex space-x-1">
            {Array.from({ length: totalSteps }, (_, i) => (
              <div 
                key={i}
                className={`w-2 h-2 rounded-full ${
                  i + 1 === stepNumber ? 'bg-gray-900' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">No active services found.</p>
            <p className="text-sm text-gray-400">Please add services in Service Management first.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" onClick={onBack} className="p-0 h-auto">
            <ArrowLeft className="h-6 w-6 text-gray-700" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">Select your Items</h1>
        </div>
        
        {/* Progress dots */}
        <div className="flex space-x-1">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div 
              key={i}
              className={`w-2 h-2 rounded-full ${
                i + 1 === stepNumber ? 'bg-gray-900' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <ServiceSelector 
        selectedService={selectedService} 
        onServiceChange={setSelectedService}
        services={services}
      />

      {/* Scrollable Content Area */}
      <div className="flex-1 flex flex-col min-h-0">
        <ServiceHeader selectedService={selectedService} services={services} />

        <ItemsList
          selectedService={selectedService}
          searchTerm={searchTerm}
          orderItems={orderData.items}
          onQuantityChange={updateItemQuantity}
          serviceItems={serviceItems}
          services={services}
        />
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex-shrink-0">
        <Button
          onClick={handleNext}
          disabled={totalItems === 0}
          className="w-full h-14 bg-black text-white rounded-2xl font-medium text-base hover:bg-gray-900 disabled:bg-gray-300 disabled:text-gray-500 transition-all duration-200"
        >
          {totalItems > 0 ? `${totalItems} Items | JOD ${totalPrice.toFixed(2)}` : '0 Items | JOD 0.00'}
        </Button>
      </div>
    </div>
  );
};
