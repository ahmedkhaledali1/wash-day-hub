
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Database } from '@/integrations/supabase/types';

type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

interface SubStatusFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  subStatus: OrderSubStatus | null;
  availableCategories: string[];
  onSubmit: (data: { name: string; category: string; color: string }) => void;
  title: string;
  submitLabel: string;
}

const SubStatusForm: React.FC<SubStatusFormProps> = ({
  isOpen,
  onOpenChange,
  subStatus,
  availableCategories,
  onSubmit,
  title,
  submitLabel
}) => {
  const [formData, setFormData] = React.useState({
    name: '',
    category: '',
    color: '#6B7280'
  });

  React.useEffect(() => {
    if (subStatus) {
      setFormData({
        name: subStatus.name,
        category: subStatus.category,
        color: subStatus.color
      });
    } else {
      setFormData({ name: '', category: '', color: '#6B7280' });
    }
  }, [subStatus]);

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.category) return;
    onSubmit(formData);
    setFormData({ name: '', category: '', color: '#6B7280' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="substatus-name">Name</Label>
            <Input
              id="substatus-name"
              value={formData.name}
              onChange={(e) => setFormData({
                ...formData,
                name: e.target.value
              })}
              placeholder="Enter sub-status name"
            />
          </div>
          <div>
            <Label htmlFor="substatus-category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({
                ...formData,
                category: value
              })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {availableCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="substatus-color">Color</Label>
            <Input
              id="substatus-color"
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({
                ...formData,
                color: e.target.value
              })}
            />
          </div>
          <Button onClick={handleSubmit} className="w-full">
            {submitLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubStatusForm;
