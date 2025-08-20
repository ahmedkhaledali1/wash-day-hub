
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, ArrowLeft } from 'lucide-react';
import { MasterServiceTab } from './components/MasterServiceTab';
import { MasterServiceForm } from './components/MasterServiceForm';
import { useMasterServices } from './hooks/useMasterServices';

interface SeedDataManagementProps {
  onBack: () => void;
}

const SeedDataManagement: React.FC<SeedDataManagementProps> = ({ onBack }) => {
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const { services, serviceItems, loading, refreshData } = useMasterServices();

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
      <MasterServiceForm
        service={editingService}
        onClose={handleServiceFormClose}
        onBack={handleServiceFormClose}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Master Seed Data Management</h1>
          <p className="text-gray-600">Manage the master service data that companies can seed from</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => setShowServiceForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service Category
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      ) : services.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Master Services Found</CardTitle>
            <CardDescription>
              Create service categories and items that companies can seed from.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Master Service Categories</CardTitle>
            <CardDescription>
              These are the service categories and items that companies can seed from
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
                  <MasterServiceTab 
                    service={service}
                    items={serviceItems.filter(item => item.category_id === service.id)}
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

export default SeedDataManagement;
