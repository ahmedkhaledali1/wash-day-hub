
import React from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPlus } from 'lucide-react';
import { CreateOwnerHeader } from './components/CreateOwnerHeader';
import { CreateOwnerForm } from './components/CreateOwnerForm';
import { useCompanies } from './hooks/useCompanies';
import { useCreateOwner } from './hooks/useCreateOwner';

interface CreateOwnerScreenProps {
  onBack: () => void;
}

const CreateOwnerScreen = ({ onBack }: CreateOwnerScreenProps) => {
  const { profile } = useAuth();
  const { companies, loadingCompanies } = useCompanies();
  const { createOwner, isSubmitting } = useCreateOwner(companies);

  const handleSubmit = async (data: any) => {
    await createOwner(data, () => {
      // Reset form is handled inside the form component
    });
  };

  if (profile?.role !== 'super_admin') {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-gray-600">
            Only super administrators can access this feature.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <CreateOwnerHeader onBack={onBack} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserPlus className="h-5 w-5" />
            <span>Create Company Owner Account</span>
          </CardTitle>
          <CardDescription>
            Create a new company owner account and assign them to a company. The owner can log in immediately with these credentials.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateOwnerForm 
            companies={companies}
            loadingCompanies={loadingCompanies}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateOwnerScreen;
