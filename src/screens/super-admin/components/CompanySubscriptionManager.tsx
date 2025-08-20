import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Crown, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  TrendingUp, 
  Plus, 
  Eye, 
  AlertTriangle,
  History,
  FileText,
  Search,
  Filter
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import EnhancedPaymentManagement from './EnhancedPaymentManagement';
import SubscriptionStatusEditor from './SubscriptionStatusEditor';

interface Company {
  id: string;
  name: string;
  email: string;
  phone: string;
  domain_identifier: string;
  status: string;
  created_at: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
}

interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  billing_period: string;
  amount_paid: number;
  start_date: string;
  end_date: string;
  company: Company;
  plan: SubscriptionPlan;
}

interface UpgradeRequest {
  id: string;
  company_id: string;
  status: string;
  requested_plan_id: string;
  requested_billing_period: string;
  request_reason?: string;
  admin_notes?: string;
  requested_at: string;
  company: Company;
  requested_plan: SubscriptionPlan;
}

interface AuditLog {
  id: string;
  subscription_id: string;
  company_id: string;
  action_type: string;
  old_values: any;
  new_values: any;
  performed_at: string;
  notes: string;
  company: Company;
}

const CompanySubscriptionManager = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [subscriptions, setSubscriptions] = useState<CompanySubscription[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<CompanySubscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
    
    // Set up realtime subscriptions
    const subscriptionChannel = supabase
      .channel('subscription-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'company_subscriptions'
      }, () => {
        fetchData();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'subscription_upgrade_requests'
      }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscriptionChannel);
    };
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch companies
      const { data: companiesData } = await supabase
        .from('companies')
        .select('*')
        .order('name');

      if (companiesData) {
        setCompanies(companiesData);
      }

      // Fetch subscriptions with company and plan details
      const { data: subscriptionsData } = await supabase
        .from('company_subscriptions')
        .select(`
          *,
          company:companies(*),
          plan:subscription_plans(*)
        `)
        .order('created_at', { ascending: false });

      if (subscriptionsData) {
        setSubscriptions(subscriptionsData.map(sub => ({
          ...sub,
          plan: {
            ...sub.plan,
            features: Array.isArray(sub.plan.features) ? sub.plan.features as string[] : []
          }
        })));
      }

      // Fetch plans
      const { data: plansData } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('display_order');

      if (plansData) {
        setPlans(plansData.map(plan => ({
          ...plan,
          features: Array.isArray(plan.features) ? plan.features as string[] : []
        })));
      }

      // Fetch upgrade requests
      const { data: upgradeRequestsData } = await supabase
        .from('subscription_upgrade_requests')
        .select(`
          *,
          company:companies(*),
          requested_plan:subscription_plans!subscription_upgrade_requests_requested_plan_id_fkey(*)
        `)
        .order('requested_at', { ascending: false });

      if (upgradeRequestsData) {
        setUpgradeRequests(upgradeRequestsData.map(request => ({
          ...request,
          requested_plan: {
            ...request.requested_plan,
            features: Array.isArray(request.requested_plan.features) 
              ? request.requested_plan.features as string[]
              : []
          }
        })));
      }

      // Fetch audit logs
      const { data: auditLogsData } = await supabase
        .from('subscription_audit_log')
        .select(`
          *,
          company:companies(*)
        `)
        .order('performed_at', { ascending: false })
        .limit(100);

      if (auditLogsData) {
        setAuditLogs(auditLogsData);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgradeRequest = async (requestId: string, action: 'approved' | 'rejected', adminNotes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const request = upgradeRequests.find(r => r.id === requestId);
      if (!request) return;

      // Update upgrade request
      const { error: updateError } = await supabase
        .from('subscription_upgrade_requests')
        .update({
          status: action,
          admin_notes: adminNotes,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // If approved, update the company's subscription
      if (action === 'approved') {
        const { error: subscriptionError } = await supabase
          .from('company_subscriptions')
          .update({
            plan_id: request.requested_plan_id,
            billing_period: request.requested_billing_period,
            status: 'active',
            updated_at: new Date().toISOString()
          })
          .eq('company_id', request.company_id);

        if (subscriptionError) throw subscriptionError;

        // Log the upgrade
        await supabase
          .from('subscription_audit_log')
          .insert({
            subscription_id: subscriptions.find(s => s.company_id === request.company_id)?.id || '',
            company_id: request.company_id,
            action_type: 'upgrade_approved',
            old_values: { plan_id: request.requested_plan_id },
            new_values: { plan_id: request.requested_plan_id, billing_period: request.requested_billing_period },
            performed_by: user.id,
            notes: `Upgrade request approved: ${adminNotes || 'No additional notes'}`
          });
      }

      toast({
        title: `Request ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        description: `Upgrade request has been ${action}`,
      });

      fetchData();

    } catch (error) {
      console.error(`Error ${action} upgrade request:`, error);
      toast({
        title: "Error",
        description: `Failed to ${action} upgrade request`,
        variant: "destructive"
      });
    }
  };

  const handleStatusChange = async (subscriptionId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('company_subscriptions')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId);

      if (error) throw error;

      toast({
        title: `Subscription ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
        description: `Subscription status has been updated to ${newStatus}`,
      });

      fetchData();

    } catch (error) {
      console.error('Error updating subscription status:', error);
      toast({
        title: "Error",
        description: "Failed to update subscription status",
        variant: "destructive"
      });
    }
  };

  const getFilteredSubscriptions = () => {
    return subscriptions.filter(sub => {
      if (selectedCompany !== 'all' && sub.company_id !== selectedCompany) return false;
      if (statusFilter !== 'all' && sub.status !== statusFilter) return false;
      if (searchTerm && !sub.company.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
      case 'expired':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Expired</Badge>;
      case 'suspended':
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" />Suspended</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getDaysUntilExpiration = (endDate: string) => {
    return Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  const filteredSubscriptions = getFilteredSubscriptions();
  const totalActiveSubscriptions = subscriptions.filter(s => s.status === 'active').length;
  const totalMonthlyRevenue = subscriptions
    .filter(s => s.status === 'active' && s.billing_period === 'monthly')
    .reduce((sum, s) => sum + s.plan.monthly_price, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Company & Subscription Management</h1>
        <p className="text-gray-600">Unified management of companies and their subscriptions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Companies</p>
                <p className="text-2xl font-bold">{companies.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-2xl font-bold">{totalActiveSubscriptions}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(totalMonthlyRevenue)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Upgrades</p>
                <p className="text-2xl font-bold">{upgradeRequests.filter(r => r.status === 'pending').length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="upgrade-requests">Upgrade Requests</TabsTrigger>
          <TabsTrigger value="audit-logs">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-64">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search companies..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    {companies.map(company => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Subscriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Company Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Billing</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Days Left</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => {
                      const daysLeft = getDaysUntilExpiration(subscription.end_date);
                      return (
                        <TableRow key={subscription.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="font-medium">{subscription.company.name}</p>
                                <p className="text-sm text-gray-600">{subscription.company.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{subscription.plan.name}</Badge>
                          </TableCell>
                          <TableCell>
                            <SubscriptionStatusEditor
                              currentStatus={subscription.status}
                              onStatusChange={(newStatus) => handleStatusChange(subscription.id, newStatus)}
                            />
                          </TableCell>
                          <TableCell className="capitalize">{subscription.billing_period}</TableCell>
                          <TableCell>{formatCurrency(subscription.amount_paid)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">{formatDate(subscription.end_date)}</span>
                              {daysLeft <= 30 && daysLeft > 0 && <AlertTriangle className="h-4 w-4 text-orange-500" />}
                              {daysLeft <= 0 && <AlertTriangle className="h-4 w-4 text-red-500" />}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`text-sm font-medium ${
                              daysLeft < 0 ? 'text-red-600' : 
                              daysLeft < 30 ? 'text-orange-600' : 'text-green-600'
                            }`}>
                              {daysLeft < 0 ? 'Expired' : `${daysLeft} days`}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedSubscription(subscription);
                                  setPaymentDialogOpen(true);
                                }}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Payment
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upgrade-requests">
          <Card>
            <CardHeader>
              <CardTitle>Upgrade Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Current Plan</TableHead>
                    <TableHead>Requested Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upgradeRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>{request.company.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">Current Plan</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{request.requested_plan.name}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={request.status === 'pending' ? 'outline' : 
                          request.status === 'approved' ? 'default' : 'destructive'}>
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(request.requested_at)}</TableCell>
                      <TableCell>
                        {request.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleUpgradeRequest(request.id, 'approved')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleUpgradeRequest(request.id, 'rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit-logs">
          <Card>
            <CardHeader>
              <CardTitle>Audit Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{formatDate(log.performed_at)}</TableCell>
                      <TableCell>{log.company.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.action_type.replace('_', ' ')}</Badge>
                      </TableCell>
                      <TableCell className="max-w-md truncate">{log.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      {selectedSubscription && (
        <EnhancedPaymentManagement
          subscription={selectedSubscription}
          isOpen={paymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          onPaymentRecorded={fetchData}
        />
      )}
    </div>
  );
};

export default CompanySubscriptionManager;
