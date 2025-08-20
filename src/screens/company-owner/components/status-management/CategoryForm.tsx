
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Category {
  value: string;
  label: string;
  is_custom: boolean;
  is_active: boolean;
}

interface CategoryFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSubmit: (category: Category) => void;
  title: string;
  submitLabel: string;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  isOpen,
  onOpenChange,
  category,
  onSubmit,
  title,
  submitLabel
}) => {
  const [formData, setFormData] = React.useState({
    label: category?.label || '',
    value: category?.value || ''
  });

  React.useEffect(() => {
    if (category) {
      setFormData({
        label: category.label,
        value: category.value
      });
    } else {
      setFormData({ label: '', value: '' });
    }
  }, [category]);

  const handleSubmit = () => {
    if (!formData.label.trim()) return;

    const updatedCategory: Category = {
      value: category?.value || formData.label.toLowerCase().replace(/\s+/g, '_'),
      label: formData.label,
      is_custom: true,
      is_active: category?.is_active ?? true
    };

    onSubmit(updatedCategory);
    setFormData({ label: '', value: '' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="category-label">Category Name</Label>
            <Input
              id="category-label"
              value={formData.label}
              onChange={(e) => setFormData({
                ...formData,
                label: e.target.value,
                value: e.target.value.toLowerCase().replace(/\s+/g, '_')
              })}
              placeholder="Enter category name"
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

export default CategoryForm;
