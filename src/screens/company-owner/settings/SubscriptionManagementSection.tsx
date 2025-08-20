import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, Calendar, DollarSign, AlertCircle, CheckCircle, TrendingUp, Clock, Crown, FileText, Download, History, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
}

interface CompanySubscription {
  id: string;
  plan_id: string;
  status: string;
  billing_period: string;
  amount_paid: number;
  start_date: string;
  end_date: string;
  plan: SubscriptionPlan;
}

interface SubscriptionPayment {
  id: string;
  amount: number;
  payment_date: string;
  billing_period: string;
  payment_method: string;
  payment_period_start: string;
  payment_period_end: string;
  payment_proof_url?: string;
  payment_proof_filename?: string;
  notes?: string;
}

interface UpgradeRequest {
  id: string;
  status: string;
  requested_plan_id: string;
  requested_billing_period: string;
  request_reason?: string;
  admin_notes?: string;
  requested_at: string;
  reviewed_at?: string;
  requested_plan?: SubscriptionPlan;
}

interface EnhancedAuditLog {
  id: string;
  action_type: string;
  performed_at: string;
  notes: string;
  subscription_plan_snapshot?: {
    name: string;
    description: string;
    monthly_price: number;
    annual_price: number;
    features: string[];
  };
  financial_impact?: {
    billing_period: string;
    amount_paid: number;
    previous_amount?: number;
    status_change?: {
      from: string;
      to: string;
    };
  };
  old_values?: any;
  new_values?: any;
}

const SubscriptionManagementSection = () => {
  const [subscription, setSubscription] = useState<CompanySubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [payments, setPayments] = useState<SubscriptionPayment[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<EnhancedAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const [upgradeReason, setUpgradeReason] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchSubscriptionData();
    
    // Set up realtime subscription for subscription changes
    const channel = supabase
      .channel('subscription-updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'company_subscriptions'
      }, () => {
        fetchSubscriptionData();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'subscription_plans'
      }, () => {
        fetchSubscriptionData();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'subscription_upgrade_requests'
      }, () => {
        fetchSubscriptionData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      setIsLoading(true);

      // Get user's company_id
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No authenticated user found');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) {
        console.log('No company_id found for user');
        return;
      }

      // Fetch current subscription
      const { data: subscriptionData, error: subError } = await supabase
        .from('company_subscriptions')
        .select(`
          *,
          plan:subscription_plans(*)
        `)
        .eq('company_id', profile.company_id)
        .eq('status', 'active')
        .maybeSingle();

      if (subError) {
        console.error('Error fetching subscription:', subError);
      }

      if (subscriptionData) {
        setSubscription({
          ...subscriptionData,
          plan: {
            ...subscriptionData.plan,
            features: Array.isArray(subscriptionData.plan.features) 
              ? subscriptionData.plan.features as string[]
              : []
          }
        });
      }

      // Fetch available plans
      const { data: plansData } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (plansData) {
        setPlans(plansData.map(plan => ({
          ...plan,
          features: Array.isArray(plan.features) ? plan.features as string[] : []
        })));
      }

      // Fetch payment history
      const { data: paymentsData } = await supabase
        .from('subscription_payments')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('payment_date', { ascending: false })
        .limit(10);

      setPayments(paymentsData || []);

      // Fetch upgrade requests
      const { data: upgradeRequestsData } = await supabase
        .from('subscription_upgrade_requests')
        .select(`
          *,
          requested_plan:subscription_plans!subscription_upgrade_requests_requested_plan_id_fkey(*)
        `)
        .eq('company_id', profile.company_id)
        .order('requested_at', { ascending: false });

      if (upgradeRequestsData) {
        setUpgradeRequests(upgradeRequestsData.map(request => ({
          ...request,
          requested_plan: request.requested_plan ? {
            ...request.requested_plan,
            features: Array.isArray(request.requested_plan.features) 
              ? request.requested_plan.features as string[]
              : []
          } : undefined
        })));
      }

      // Fetch enhanced audit logs with subscription plan snapshots
      const { data: auditLogsData } = await supabase
        .from('subscription_audit_log')
        .select('*')
        .eq('company_id', profile.company_id)
        .order('performed_at', { ascending: false })
        .limit(20);

      setAuditLogs(auditLogsData || []);

    } catch (error) {
      console.error('Error fetching subscription data:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgradeRequest = async () => {
    if (!selectedPlan || !subscription) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id')
        .eq('id', user.id)
        .single();

      if (!profile?.company_id) return;

      const { error } = await supabase
        .from('subscription_upgrade_requests')
        .insert({
          company_id: profile.company_id,
          current_plan_id: subscription.plan_id,
          requested_plan_id: selectedPlan,
          requested_billing_period: billingPeriod,
          request_reason: upgradeReason,
          requested_by: user.id
        });

      if (error) throw error;

      toast({
        title: "Upgrade Request Submitted",
        description: "Your upgrade request has been submitted for admin review",
      });

      setUpgradeDialogOpen(false);
      setSelectedPlan('');
      setUpgradeReason('');
      fetchSubscriptionData();

    } catch (error) {
      console.error('Error submitting upgrade request:', error);
      toast({
        title: "Error",
        description: "Failed to submit upgrade request",
        variant: "destructive"
      });
    }
  };

  const downloadPaymentProof = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast({
        title: "Error",
        description: "Failed to download payment proof",
        variant: "destructive"
      });
    }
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

  const getUpgradeRequestBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getActionTypeBadge = (actionType: string) => {
    switch (actionType) {
      case 'subscription_created':
        return <Badge className="bg-blue-100 text-blue-800"><Package className="h-3 w-3 mr-1" />Created</Badge>;
      case 'status_change':
        return <Badge className="bg-yellow-100 text-yellow-800"><TrendingUp className="h-3 w-3 mr-1" />Status Change</Badge>;
      case 'plan_changed':
        return <Badge className="bg-purple-100 text-purple-800"><Crown className="h-3 w-3 mr-1" />Plan Changed</Badge>;
      case 'subscription_updated':
        return <Badge variant="outline"><History className="h-3 w-3 mr-1" />Updated</Badge>;
      default:
        return <Badge variant="secondary">{actionType.replace('_', ' ')}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-500" />
              No Active Subscription
            </CardTitle>
            <CardDescription>
              You don't have an active subscription. Contact your administrator to set up a subscription plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={fetchSubscriptionData} variant="outline">
              Refresh
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Current Subscription
          </CardTitle>
          <CardDescription>
            Your active subscription plan and details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{subscription.plan.name}</h3>
              <p className="text-sm text-gray-600">{subscription.plan.description}</p>
              <p className="text-sm text-gray-600">
                {formatCurrency(subscription.billing_period === 'monthly' 
                  ? subscription.plan.monthly_price 
                  : subscription.plan.annual_price
                )}/{subscription.billing_period}
              </p>
            </div>
            {getStatusBadge(subscription.status)}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Started: {formatDate(subscription.start_date)}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Expires: {formatDate(subscription.end_date)}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <span className="text-sm">Last Payment: {formatCurrency(subscription.amount_paid)}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Request Upgrade
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request Plan Upgrade</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Select New Plan</label>
                    <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.filter(plan => plan.id !== subscription.plan_id).map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            {plan.name} - {formatCurrency(billingPeriod === 'monthly' ? plan.monthly_price : plan.annual_price)}/{billingPeriod}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Billing Period</label>
                    <Select value={billingPeriod} onValueChange={setBillingPeriod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Reason for Upgrade (Optional)</label>
                    <Textarea
                      placeholder="Tell us why you want to upgrade..."
                      value={upgradeReason}
                      onChange={(e) => setUpgradeReason(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleUpgradeRequest} disabled={!selectedPlan}>
                      Submit Request
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Plan Features */}
      <Card>
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
          <CardDescription>
            What's included in your current plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {subscription.plan.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Upgrade Requests */}
      {upgradeRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upgrade Requests</CardTitle>
            <CardDescription>
              Your subscription upgrade requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upgradeRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium">
                      Upgrade to {request.requested_plan?.name} ({request.requested_billing_period})
                    </p>
                    <p className="text-sm text-gray-600">
                      Requested: {formatDate(request.requested_at)}
                    </p>
                    {request.admin_notes && (
                      <p className="text-sm text-gray-600 mt-1">
                        Admin notes: {request.admin_notes}
                      </p>
                    )}
                  </div>
                  {getUpgradeRequestBadge(request.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>
            Your payment records with detailed information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-gray-500">No payment history available</p>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div key={payment.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{formatDate(payment.payment_date)}</p>
                      <p className="text-sm text-gray-600">
                        {payment.payment_method} • {payment.billing_period}
                      </p>
                    </div>
                    <span className="font-medium text-lg">{formatCurrency(payment.amount)}</span>
                  </div>
                  
                  {payment.payment_period_start && payment.payment_period_end && (
                    <div className="text-sm text-gray-600">
                      <p>Period: {formatDate(payment.payment_period_start)} - {formatDate(payment.payment_period_end)}</p>
                    </div>
                  )}
                  
                  {payment.notes && (
                    <p className="text-sm text-gray-600">Notes: {payment.notes}</p>
                  )}
                  
                  {payment.payment_proof_url && (
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadPaymentProof(payment.payment_proof_url!, payment.payment_proof_filename || 'payment-proof')}
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Download Receipt
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Audit Logs */}
      {auditLogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Subscription Activity
            </CardTitle>
            <CardDescription>
              Detailed subscription history with preserved plan information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {auditLogs.map((log) => (
                <div key={log.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getActionTypeBadge(log.action_type)}
                        <span className="text-sm text-gray-500">{formatDate(log.performed_at)}</span>
                      </div>
                      <p className="font-medium">{log.notes}</p>
                    </div>
                  </div>

                  {/* Plan Snapshot Information */}
                  {log.subscription_plan_snapshot && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                        <Package className="h-4 w-4" />
                        Plan Details (Preserved)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <p><strong>Name:</strong> {log.subscription_plan_snapshot.name}</p>
                        <p><strong>Monthly:</strong> {formatCurrency(log.subscription_plan_snapshot.monthly_price)}</p>
                        <p><strong>Annual:</strong> {formatCurrency(log.subscription_plan_snapshot.annual_price)}</p>
                        <p><strong>Features:</strong> {log.subscription_plan_snapshot.features.length} items</p>
                      </div>
                      {log.subscription_plan_snapshot.description && (
                        <p className="text-sm mt-1 text-gray-600">{log.subscription_plan_snapshot.description}</p>
                      )}
                    </div>
                  )}

                  {/* Financial Impact */}
                  {log.financial_impact && (
                    <div className="bg-green-50 p-3 rounded-lg">
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        Financial Impact
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <p><strong>Billing Period:</strong> {log.financial_impact.billing_period}</p>
                        <p><strong>Amount Paid:</strong> {formatCurrency(log.financial_impact.amount_paid)}</p>
                        {log.financial_impact.previous_amount && (
                          <p><strong>Previous Amount:</strong> {formatCurrency(log.financial_impact.previous_amount)}</p>
                        )}
                        {log.financial_impact.status_change && (
                          <p><strong>Status:</strong> {log.financial_impact.status_change.from} → {log.financial_impact.status_change.to}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Raw Changes (if needed for debugging) */}
                  {(log.old_values || log.new_values) && (
                    <details className="text-xs">
                      <summary className="cursor-pointer text-gray-500 hover:text-gray-700">
                        View Raw Changes
                      </summary>
                      <div className="mt-2 bg-gray-50 p-2 rounded">
                        {log.old_values && (
                          <div className="mb-2">
                            <strong>Previous Values:</strong>
                            <pre className="whitespace-pre-wrap">{JSON.stringify(log.old_values, null, 2)}</pre>
                          </div>
                        )}
                        {log.new_values && (
                          <div>
                            <strong>New Values:</strong>
                            <pre className="whitespace-pre-wrap">{JSON.stringify(log.new_values, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SubscriptionManagementSection;
