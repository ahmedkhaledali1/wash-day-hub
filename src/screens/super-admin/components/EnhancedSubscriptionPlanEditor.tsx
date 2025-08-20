
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Edit, Plus, X, History, Save, AlertCircle, Users, Trash2, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  is_active: boolean;
  display_order: number;
  max_orders?: number;
  max_customers?: number;
}

interface PlanSubscriberCount {
  active_count: number;
  total_count: number;
  expired_count: number;
  suspended_count: number;
}

interface EnhancedSubscriptionPlanEditorProps {
  plans: SubscriptionPlan[];
  onRefresh: () => void;
  isLoading?: boolean;
}

const EnhancedSubscriptionPlanEditor = ({ plans, onRefresh, isLoading }: EnhancedSubscriptionPlanEditorProps) => {
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [subscriberCounts, setSubscriberCounts] = useState<Record<string, PlanSubscriberCount>>({});
  const [newFeature, setNewFeature] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<SubscriptionPlan | null>(null);
  const { toast } = useToast();

  // Fetch subscriber counts for all plans
  const fetchSubscriberCounts = async () => {
    try {
      const counts: Record<string, PlanSubscriberCount> = {};
      
      for (const plan of plans) {
        const { data, error } = await supabase
          .rpc('get_plan_subscriber_count', { plan_id_param: plan.id });

        if (error) {
          console.error(`Error fetching count for plan ${plan.id}:`, error);
          continue;
        }

        if (data && data.length > 0) {
          counts[plan.id] = {
            active_count: Number(data[0].active_count),
            total_count: Number(data[0].total_count),
            expired_count: Number(data[0].expired_count),
            suspended_count: Number(data[0].suspended_count)
          };
        } else {
          counts[plan.id] = {
            active_count: 0,
            total_count: 0,
            expired_count: 0,
            suspended_count: 0
          };
        }
      }
      
      setSubscriberCounts(counts);
    } catch (error) {
      console.error('Error fetching subscriber counts:', error);
    }
  };

  useEffect(() => {
    if (plans.length > 0) {
      fetchSubscriberCounts();
    }
  }, [plans]);

  const handleEditPlan = (plan: SubscriptionPlan) => {
    setEditingPlan({ ...plan });
    setIsDialogOpen(true);
  };

  const handleCreatePlan = () => {
    setEditingPlan({
      id: '',
      name: '',
      description: '',
      monthly_price: 0,
      annual_price: 0,
      features: [],
      is_active: true,
      display_order: plans.length + 1,
      max_orders: undefined,
      max_customers: undefined
    });
    setIsDialogOpen(true);
  };

  const handleSavePlan = async () => {
    if (!editingPlan) return;

    try {
      setIsSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const planData = {
        name: editingPlan.name,
        description: editingPlan.description,
        monthly_price: editingPlan.monthly_price,
        annual_price: editingPlan.annual_price,
        features: editingPlan.features,
        is_active: editingPlan.is_active,
        display_order: editingPlan.display_order,
        max_orders: editingPlan.max_orders,
        max_customers: editingPlan.max_customers,
        updated_at: new Date().toISOString()
      };

      if (editingPlan.id) {
        // Update existing plan
        const { error } = await supabase
          .from('subscription_plans')
          .update(planData)
          .eq('id', editingPlan.id);

        if (error) throw error;

        // Log the change
        const oldPlan = plans.find(p => p.id === editingPlan.id);
        await supabase
          .from('subscription_plan_changes')
          .insert({
            plan_id: editingPlan.id,
            changed_by: user.id,
            change_type: 'plan_updated',
            old_values: oldPlan ? JSON.parse(JSON.stringify(oldPlan)) : null,
            new_values: JSON.parse(JSON.stringify(planData)),
            change_notes: 'Plan updated via admin interface'
          });

        toast({
          title: "Plan Updated",
          description: "Subscription plan has been updated successfully",
        });
      } else {
        // Create new plan
        const { data, error } = await supabase
          .from('subscription_plans')
          .insert(planData)
          .select()
          .single();

        if (error) throw error;

        // Log the creation
        await supabase
          .from('subscription_plan_changes')
          .insert({
            plan_id: data.id,
            changed_by: user.id,
            change_type: 'plan_created',
            old_values: null,
            new_values: JSON.parse(JSON.stringify(planData)),
            change_notes: 'Plan created via admin interface'
          });

        toast({
          title: "Plan Created",
          description: "New subscription plan has been created successfully",
        });
      }

      setIsDialogOpen(false);
      setEditingPlan(null);
      onRefresh();

    } catch (error) {
      console.error('Error saving plan:', error);
      toast({
        title: "Error",
        description: "Failed to save subscription plan",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePlan = async (plan: SubscriptionPlan) => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .delete()
        .eq('id', plan.id);

      if (error) {
        if (error.message.includes('Cannot delete subscription plan with active subscribers')) {
          toast({
            title: "Cannot Delete Plan",
            description: "This plan has active subscribers. Please migrate or pause all subscribers before deleting.",
            variant: "destructive"
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Plan Deleted",
        description: "Subscription plan has been deleted successfully",
      });

      setPlanToDelete(null);
      onRefresh();

    } catch (error) {
      console.error('Error deleting plan:', error);
      toast({
        title: "Error",
        description: "Failed to delete subscription plan",
        variant: "destructive"
      });
    }
  };

  const togglePlanStatus = async (plan: SubscriptionPlan) => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .update({ 
          is_active: !plan.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', plan.id);

      if (error) throw error;

      toast({
        title: plan.is_active ? "Plan Deactivated" : "Plan Activated",
        description: `Plan has been ${plan.is_active ? 'deactivated' : 'activated'} successfully`,
      });

      onRefresh();

    } catch (error) {
      console.error('Error toggling plan status:', error);
      toast({
        title: "Error",
        description: "Failed to update plan status",
        variant: "destructive"
      });
    }
  };

  const addFeature = () => {
    if (newFeature.trim() && editingPlan) {
      setEditingPlan({
        ...editingPlan,
        features: [...editingPlan.features, newFeature.trim()]
      });
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    if (editingPlan) {
      setEditingPlan({
        ...editingPlan,
        features: editingPlan.features.filter((_, i) => i !== index)
      });
    }
  };

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;

  const getSubscriberCount = (planId: string) => {
    return subscriberCounts[planId] || { active_count: 0, total_count: 0, expired_count: 0, suspended_count: 0 };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading subscription plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Subscription Plans</h2>
          <p className="text-gray-600">Manage subscription plans and pricing with enhanced controls</p>
        </div>
        <Button onClick={handleCreatePlan}>
          <Plus className="h-4 w-4 mr-2" />
          Create Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const counts = getSubscriberCount(plan.id);
          const hasActiveSubscribers = counts.active_count > 0;
          
          return (
            <Card key={plan.id} className={`${plan.is_active ? '' : 'opacity-50'} relative`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      {plan.name}
                      {plan.is_active && <Badge variant="default">Active</Badge>}
                      {!plan.is_active && <Badge variant="secondary">Inactive</Badge>}
                      {hasActiveSubscribers && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700">
                          <Users className="h-3 w-3 mr-1" />
                          {counts.active_count}
                        </Badge>
                      )}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{plan.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => togglePlanStatus(plan)}
                      title={plan.is_active ? "Deactivate plan" : "Activate plan"}
                    >
                      {plan.is_active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditPlan(plan)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={hasActiveSubscribers}
                          className={hasActiveSubscribers ? "opacity-50" : ""}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Subscription Plan</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{plan.name}"? This action cannot be undone.
                            {hasActiveSubscribers && (
                              <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded">
                                <p className="text-sm text-yellow-800">
                                  ⚠️ This plan has {counts.active_count} active subscriber(s). You must migrate or pause all subscribers before deletion.
                                </p>
                              </div>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeletePlan(plan)}
                            disabled={hasActiveSubscribers}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete Plan
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(plan.monthly_price)}/month</p>
                    <p className="text-lg text-gray-600">{formatCurrency(plan.annual_price)}/year</p>
                  </div>
                  
                  {/* Subscriber Statistics */}
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm font-medium mb-2">Subscribers</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span>Active:</span>
                        <span className="font-medium text-green-600">{counts.active_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total:</span>
                        <span className="font-medium">{counts.total_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Expired:</span>
                        <span className="font-medium text-red-600">{counts.expired_count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Suspended:</span>
                        <span className="font-medium text-yellow-600">{counts.suspended_count}</span>
                      </div>
                    </div>
                  </div>

                  {(plan.max_orders || plan.max_customers) && (
                    <div className="text-sm text-gray-600">
                      {plan.max_orders && <p>Max Orders: {plan.max_orders}</p>}
                      {plan.max_customers && <p>Max Customers: {plan.max_customers}</p>}
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-sm font-medium">Features:</p>
                    <ul className="text-sm space-y-1">
                      {plan.features.slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                          {feature}
                        </li>
                      ))}
                      {plan.features.length > 3 && (
                        <li className="text-xs text-gray-500">
                          +{plan.features.length - 3} more features
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit/Create Plan Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPlan?.id ? 'Edit Plan' : 'Create New Plan'}
            </DialogTitle>
          </DialogHeader>
          
          {editingPlan && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Plan Name</Label>
                  <Input
                    id="name"
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({...editingPlan, name: e.target.value})}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={editingPlan.is_active}
                    onCheckedChange={(checked) => setEditingPlan({...editingPlan, is_active: checked})}
                  />
                  <Label htmlFor="active">Active</Label>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editingPlan.description}
                  onChange={(e) => setEditingPlan({...editingPlan, description: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="monthly_price">Monthly Price ($)</Label>
                  <Input
                    id="monthly_price"
                    type="number"
                    step="0.01"
                    value={editingPlan.monthly_price}
                    onChange={(e) => setEditingPlan({...editingPlan, monthly_price: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <Label htmlFor="annual_price">Annual Price ($)</Label>
                  <Input
                    id="annual_price"
                    type="number"
                    step="0.01"
                    value={editingPlan.annual_price}
                    onChange={(e) => setEditingPlan({...editingPlan, annual_price: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="max_orders">Max Orders (optional)</Label>
                  <Input
                    id="max_orders"
                    type="number"
                    value={editingPlan.max_orders || ''}
                    onChange={(e) => setEditingPlan({...editingPlan, max_orders: e.target.value ? parseInt(e.target.value) : undefined})}
                  />
                </div>
                <div>
                  <Label htmlFor="max_customers">Max Customers (optional)</Label>
                  <Input
                    id="max_customers"
                    type="number"
                    value={editingPlan.max_customers || ''}
                    onChange={(e) => setEditingPlan({...editingPlan, max_customers: e.target.value ? parseInt(e.target.value) : undefined})}
                  />
                </div>
              </div>

              <div>
                <Label>Features</Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a feature"
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                    />
                    <Button type="button" onClick={addFeature}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {editingPlan.features.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm">{feature}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFeature(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSavePlan} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Plan'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EnhancedSubscriptionPlanEditor;
