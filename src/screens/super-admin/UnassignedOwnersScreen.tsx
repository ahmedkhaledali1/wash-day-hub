import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserX, Building2, ArrowLeft } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Company = Database['public']['Tables']['companies']['Row'];

interface UnassignedOwnersScreenProps {
  onBack: () => void;
}

const UnassignedOwnersScreen = ({ onBack }: UnassignedOwnersScreenProps) => {
  const [unassignedOwners, setUnassignedOwners] = useState<Profile[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selectedCompanies, setSelectedCompanies] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch unassigned company admins
      const { data: ownersData, error: ownersError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'company_admin')
        .is('company_id', null);

      if (ownersError) throw ownersError;

      // Fetch all companies
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .eq('status', 'active')
        .order('name');

      if (companiesError) throw companiesError;

      setUnassignedOwners(ownersData || []);
      setCompanies(companiesData || []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load unassigned owners data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOwner = async (ownerId: string) => {
    const companyId = selectedCompanies[ownerId];
    if (!companyId) {
      toast({
        title: "Error",
        description: "Please select a company first",
        variant: "destructive",
      });
      return;
    }

    try {
      setAssigning(ownerId);

      const { error } = await supabase
        .from('profiles')
        .update({ company_id: companyId })
        .eq('id', ownerId);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Owner successfully assigned to company",
      });

      fetchData();
      
      setSelectedCompanies(prev => {
        const updated = { ...prev };
        delete updated[ownerId];
        return updated;
      });
    } catch (error: any) {
      console.error('Error assigning owner:', error);
      toast({
        title: "Error",
        description: "Failed to assign owner to company",
        variant: "destructive",
      });
    } finally {
      setAssigning(null);
    }
  };

  const handleCompanySelection = (ownerId: string, companyId: string) => {
    setSelectedCompanies(prev => ({
      ...prev,
      [ownerId]: companyId
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading unassigned owners...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Unassigned Company Owners</h1>
          <p className="text-gray-600">Assign company admins to their respective companies</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserX className="h-5 w-5" />
            <span>Unassigned Company Owners</span>
          </CardTitle>
          <CardDescription>
            Company admins who haven't been assigned to a specific company yet
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unassignedOwners.length === 0 ? (
            <div className="text-center py-8">
              <UserX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No unassigned company owners found</p>
              <p className="text-sm text-gray-400 mt-2">
                All company admins have been assigned to companies
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Assign to Company</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unassignedOwners.map((owner) => (
                  <TableRow key={owner.id}>
                    <TableCell>
                      <div className="font-medium">
                        {owner.first_name && owner.last_name 
                          ? `${owner.first_name} ${owner.last_name}`
                          : 'Name not provided'
                        }
                      </div>
                    </TableCell>
                    <TableCell>{owner.email}</TableCell>
                    <TableCell>{owner.phone || 'Not provided'}</TableCell>
                    <TableCell>
                      <Select
                        value={selectedCompanies[owner.id] || ''}
                        onValueChange={(value) => handleCompanySelection(owner.id, value)}
                      >
                        <SelectTrigger className="w-[200px]">
                          <SelectValue placeholder="Select company" />
                        </SelectTrigger>
                        <SelectContent>
                          {companies.map((company) => (
                            <SelectItem key={company.id} value={company.id}>
                              <div className="flex items-center space-x-2">
                                <Building2 className="h-4 w-4" />
                                <span>{company.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button
                        onClick={() => handleAssignOwner(owner.id)}
                        disabled={!selectedCompanies[owner.id] || assigning === owner.id}
                        size="sm"
                      >
                        {assigning === owner.id ? 'Assigning...' : 'Assign'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UnassignedOwnersScreen;
