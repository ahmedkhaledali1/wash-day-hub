import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Tag, Percent, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency, formatCompactCurrency } from '@/lib/currency';

interface Discount {
  id: string;
  title: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  description: string;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  status: 'active' | 'inactive' | 'expired';
  conditions: string;
}

const DiscountsCoupons = () => {
  const [discounts, setDiscounts] = useState<Discount[]>([
    {
      id: '1',
      title: '20% Off Winter Coats',
      code: 'WINTER20',
      type: 'percentage',
      value: 20,
      description: 'Seasonal discount for winter coat cleaning',
      startDate: '2024-01-01',
      endDate: '2024-03-31',
      usageLimit: 100,
      usedCount: 34,
      status: 'active',
      conditions: 'Valid only for coat cleaning services'
    },
    {
      id: '2',
      title: 'New Customer JOD 15 Off',
      code: 'NEWCUST15',
      type: 'fixed',
      value: 15,
      description: 'Welcome discount for first-time customers',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      usageLimit: 500,
      usedCount: 127,
      status: 'active',
      conditions: 'Minimum order value JOD 75'
    }
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newDiscount, setNewDiscount] = useState<{
    title: string;
    code: string;
    type: 'percentage' | 'fixed';
    value: number;
    description: string;
    startDate: string;
    endDate: string;
    usageLimit: number;
    conditions: string;
  }>({
    title: '',
    code: '',
    type: 'percentage',
    value: 0,
    description: '',
    startDate: '',
    endDate: '',
    usageLimit: 0,
    conditions: ''
  });

  const handleCreateDiscount = () => {
    const discount: Discount = {
      id: Date.now().toString(),
      ...newDiscount,
      usedCount: 0,
      status: 'active'
    };
    setDiscounts([...discounts, discount]);
    setIsCreateDialogOpen(false);
    setNewDiscount({
      title: '',
      code: '',
      type: 'percentage',
      value: 0,
      description: '',
      startDate: '',
      endDate: '',
      usageLimit: 0,
      conditions: ''
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Discounts & Coupons</h2>
          <p className="text-gray-600">Create and manage promotional offers</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Discount
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Discount</DialogTitle>
              <DialogDescription>
                Set up a new promotional offer or coupon code
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Discount Title</Label>
                <Input
                  id="title"
                  value={newDiscount.title}
                  onChange={(e) => setNewDiscount({...newDiscount, title: e.target.value})}
                  placeholder="e.g., Winter Special Offer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Promo Code</Label>
                <Input
                  id="code"
                  value={newDiscount.code}
                  onChange={(e) => setNewDiscount({...newDiscount, code: e.target.value.toUpperCase()})}
                  placeholder="e.g., WINTER20"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Discount Type</Label>
                <Select value={newDiscount.type} onValueChange={(value: 'percentage' | 'fixed') => setNewDiscount({...newDiscount, type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Discount Value</Label>
                <Input
                  id="value"
                  type="number"
                  value={newDiscount.value}
                  onChange={(e) => setNewDiscount({...newDiscount, value: parseFloat(e.target.value)})}
                  placeholder={newDiscount.type === 'percentage' ? '20' : '100'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={newDiscount.startDate}
                  onChange={(e) => setNewDiscount({...newDiscount, startDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={newDiscount.endDate}
                  onChange={(e) => setNewDiscount({...newDiscount, endDate: e.target.value})}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={newDiscount.description}
                  onChange={(e) => setNewDiscount({...newDiscount, description: e.target.value})}
                  placeholder="Brief description of the offer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  value={newDiscount.usageLimit}
                  onChange={(e) => setNewDiscount({...newDiscount, usageLimit: parseInt(e.target.value)})}
                  placeholder="100"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="conditions">Terms & Conditions</Label>
                <Textarea
                  id="conditions"
                  value={newDiscount.conditions}
                  onChange={(e) => setNewDiscount({...newDiscount, conditions: e.target.value})}
                  placeholder="Any specific conditions or restrictions"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateDiscount}>
                Create Discount
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {discounts.map((discount) => (
          <Card key={discount.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{discount.title}</CardTitle>
                  <CardDescription>{discount.description}</CardDescription>
                </div>
                <Badge className={getStatusColor(discount.status)}>
                  {discount.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Tag className="h-4 w-4 text-blue-500" />
                  <span className="font-mono text-sm bg-blue-50 px-2 py-1 rounded">
                    {discount.code}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Percent className="h-4 w-4 text-green-500" />
                  <span className="text-sm">
                    {discount.type === 'percentage' ? `${discount.value}%` : formatCompactCurrency(discount.value)} off
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">
                    {new Date(discount.startDate).toLocaleDateString()} - {new Date(discount.endDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="text-sm text-gray-600">
                  <div>Used: {discount.usedCount} / {discount.usageLimit}</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(discount.usedCount / discount.usageLimit) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {discount.conditions && (
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                    {discount.conditions}
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DiscountsCoupons;
