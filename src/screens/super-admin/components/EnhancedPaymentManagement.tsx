
import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Download, Calendar, DollarSign, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: string;
  billing_period: string;
  amount_paid: number;
  start_date: string;
  end_date: string;
  company: { name: string };
  plan: { name: string; monthly_price: number; annual_price: number };
}

interface PaymentRecord {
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

interface EnhancedPaymentManagementProps {
  subscription: CompanySubscription;
  isOpen: boolean;
  onClose: () => void;
  onPaymentRecorded: () => void;
}

const EnhancedPaymentManagement = ({
  subscription,
  isOpen,
  onClose,
  onPaymentRecorded
}: EnhancedPaymentManagementProps) => {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const [paymentPeriodStart, setPaymentPeriodStart] = useState('');
  const [paymentPeriodEnd, setPaymentPeriodEnd] = useState('');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a PDF or image file",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "File size must be less than 5MB",
          variant: "destructive"
        });
        return;
      }

      setPaymentProof(file);
    }
  };

  const uploadPaymentProof = async (file: File): Promise<{url: string, filename: string}> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `payment-proof-${Date.now()}.${fileExt}`;
    const filePath = `payment-proofs/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('order-pictures')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('order-pictures')
      .getPublicUrl(filePath);

    return { url: publicUrl, filename: file.name };
  };

  const calculatePeriodDates = () => {
    const startDate = new Date(paymentPeriodStart);
    const endDate = new Date(startDate);
    
    if (billingPeriod === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
      endDate.setDate(endDate.getDate() - 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
      endDate.setDate(endDate.getDate() - 1);
    }
    
    setPaymentPeriodEnd(endDate.toISOString().split('T')[0]);
  };

  const handleRecordPayment = async () => {
    if (!paymentAmount || !paymentPeriodStart || !paymentPeriodEnd) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let paymentProofUrl = null;
      let paymentProofFilename = null;

      // Upload payment proof if provided
      if (paymentProof) {
        const { url, filename } = await uploadPaymentProof(paymentProof);
        paymentProofUrl = url;
        paymentProofFilename = filename;
      }

      const amount = parseFloat(paymentAmount);
      
      // Record the payment
      const { error: paymentError } = await supabase
        .from('subscription_payments')
        .insert({
          subscription_id: subscription.id,
          company_id: subscription.company_id,
          amount,
          billing_period: billingPeriod,
          payment_method: paymentMethod,
          payment_period_start: paymentPeriodStart,
          payment_period_end: paymentPeriodEnd,
          payment_proof_url: paymentProofUrl,
          payment_proof_filename: paymentProofFilename,
          notes: paymentNotes,
          recorded_by: user.id
        });

      if (paymentError) throw paymentError;

      // Update subscription end date
      const newEndDate = new Date(paymentPeriodEnd);
      newEndDate.setDate(newEndDate.getDate() + 1); // Add one day to make it inclusive

      const { error: updateError } = await supabase
        .from('company_subscriptions')
        .update({
          end_date: newEndDate.toISOString(),
          status: 'active',
          amount_paid: amount,
          updated_at: new Date().toISOString()
        })
        .eq('id', subscription.id);

      if (updateError) throw updateError;

      // Log the payment in audit log
      await supabase
        .from('subscription_audit_log')
        .insert({
          subscription_id: subscription.id,
          company_id: subscription.company_id,
          action_type: 'payment_recorded',
          new_values: {
            amount,
            payment_method: paymentMethod,
            payment_period_start: paymentPeriodStart,
            payment_period_end: paymentPeriodEnd,
            billing_period: billingPeriod
          },
          performed_by: user.id,
          notes: `Payment of $${amount} recorded for ${billingPeriod} billing period`
        });

      toast({
        title: "Payment Recorded",
        description: `Payment of $${amount} has been recorded successfully`,
      });

      // Reset form
      setPaymentAmount('');
      setPaymentMethod('cash');
      setPaymentNotes('');
      setPaymentPeriodStart('');
      setPaymentPeriodEnd('');
      setPaymentProof(null);
      
      onPaymentRecorded();
      onClose();

    } catch (error) {
      console.error('Error recording payment:', error);
      toast({
        title: "Error",
        description: "Failed to record payment",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const generateDefaultPeriod = () => {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    setPaymentPeriodStart(startDate.toISOString().split('T')[0]);
    
    if (billingPeriod === 'monthly') {
      const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setPaymentPeriodEnd(endDate.toISOString().split('T')[0]);
    } else {
      const endDate = new Date(today.getFullYear() + 1, today.getMonth(), 0);
      setPaymentPeriodEnd(endDate.toISOString().split('T')[0]);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      generateDefaultPeriod();
    }
  }, [isOpen, billingPeriod]);

  React.useEffect(() => {
    if (paymentPeriodStart && billingPeriod) {
      calculatePeriodDates();
    }
  }, [paymentPeriodStart, billingPeriod]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Company Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Company</Label>
                  <p className="text-sm">{subscription.company.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Plan</Label>
                  <p className="text-sm">{subscription.plan.name}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Payment Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="method">Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="billing">Billing Period</Label>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start">Payment Period Start</Label>
              <Input
                id="start"
                type="date"
                value={paymentPeriodStart}
                onChange={(e) => setPaymentPeriodStart(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="end">Payment Period End</Label>
              <Input
                id="end"
                type="date"
                value={paymentPeriodEnd}
                onChange={(e) => setPaymentPeriodEnd(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="proof">Payment Proof (Optional)</Label>
            <div className="mt-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                {paymentProof ? paymentProof.name : 'Upload Payment Proof'}
              </Button>
              {paymentProof && (
                <p className="text-sm text-gray-600 mt-1">
                  Selected: {paymentProof.name} ({(paymentProof.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes..."
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleRecordPayment} 
              disabled={!paymentAmount || !paymentPeriodStart || !paymentPeriodEnd || isUploading}
            >
              {isUploading ? 'Recording...' : 'Record Payment'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedPaymentManagement;
