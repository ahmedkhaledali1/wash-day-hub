
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Settings } from 'lucide-react';
import { ServiceTab } from '../components/ServiceTab';
import { ServiceForm } from '../components/ServiceForm';
import { ServiceDataSeeder } from '../components/ServiceDataSeeder';
import { useCompanyServices } from '../hooks/useCompanyServices';

const ServiceManagementSection: React.FC = () => {
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const { services, serviceItems, loading, refreshData } = useCompanyServices();

  const handleEditService = (service: any) => {
    setEditingService(service);
    setShowServiceForm(true);
  };

  const handleServiceFormClose = () => {
    setShowServiceForm(false);
    setEditingService(null);
    refreshData();
  };

  if (showServiceForm) {
    return (
      <ServiceForm
        service={editingService}
        onClose={handleServiceFormClose}
        onBack={handleServiceFormClose}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Service Management</h2>
        <p className="text-gray-600">Manage your services and pricing</p>
      </div>

      <div className="flex justify-end space-x-2">
        <ServiceDataSeeder onSeedComplete={refreshData} />
        <Button onClick={() => setShowServiceForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      ) : services.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Services Found</CardTitle>
            <CardDescription>
              You haven't set up any services yet. Use the "Seed Sample Data" button to get started with predefined services.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your Services</CardTitle>
            <CardDescription>
              Manage your service categories and items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={services[0]?.slug} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                {services.map((service) => (
                  <TabsTrigger key={service.slug} value={service.slug}>
                    {service.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              
              {services.map((service) => (
                <TabsContent key={service.slug} value={service.slug}>
                  <ServiceTab 
                    service={service}
                    items={serviceItems.filter(item => item.service_id === service.id)}
                    onEditService={handleEditService}
                    onRefresh={refreshData}
                  />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ServiceManagementSection;
