
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

interface Category {
  value: string;
  label: string;
  is_custom: boolean;
  is_active: boolean;
}

export const useCategoryManagement = (companyId: string, onCategoryChange: () => void) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('order_sub_status_categories')
        .select('*')
        .eq('company_id', companyId)
        .order('label');

      if (error) throw error;

      const allCategories = (data || []).map(cat => ({
        value: cat.value,
        label: cat.label,
        is_custom: true,
        is_active: cat.is_active
      }));

      setCategories(allCategories);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: "Failed to load categories",
        variant: "destructive",
      });
    }
  };

  const handleAddCategory = async (category: Category) => {
    try {
      const { error } = await supabase
        .from('order_sub_status_categories')
        .insert({
          company_id: companyId,
          label: category.label,
          value: category.value,
          is_active: true
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category added successfully",
      });
      
      setIsAddDialogOpen(false);
      fetchCategories();
      onCategoryChange();
    } catch (error: any) {
      console.error('Error adding category:', error);
      toast({
        title: "Error",
        description: "Failed to add category",
        variant: "destructive",
      });
    }
  };

  const handleEditCategory = async (category: Category) => {
    if (!editingCategory) return;

    try {
      const updatedValue = category.label.toLowerCase().replace(/\s+/g, '_');
      
      // Update the category record
      const { error: categoryError } = await supabase
        .from('order_sub_status_categories')
        .update({
          label: category.label,
          value: updatedValue
        })
        .eq('company_id', companyId)
        .eq('value', editingCategory.value);

      if (categoryError) throw categoryError;

      // Update all sub-statuses that use this category
      const { error: subStatusError } = await supabase
        .from('order_sub_statuses')
        .update({
          category: updatedValue
        })
        .eq('company_id', companyId)
        .eq('category', editingCategory.value);

      if (subStatusError) throw subStatusError;

      toast({
        title: "Success",
        description: "Category updated successfully",
      });
      
      setEditingCategory(null);
      fetchCategories();
      onCategoryChange();
    } catch (error: any) {
      console.error('Error updating category:', error);
      toast({
        title: "Error",
        description: "Failed to update category",
        variant: "destructive",
      });
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      const { error } = await supabase
        .from('order_sub_status_categories')
        .update({ is_active: !category.is_active })
        .eq('company_id', companyId)
        .eq('value', category.value);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Category ${!category.is_active ? 'activated' : 'deactivated'} successfully`,
      });
      
      fetchCategories();
      onCategoryChange();
    } catch (error: any) {
      console.error('Error toggling category:', error);
      toast({
        title: "Error",
        description: "Failed to update category",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    try {
      // Check if any sub-statuses are using this category
      const { data: subStatuses, error: checkError } = await supabase
        .from('order_sub_statuses')
        .select('id')
        .eq('company_id', companyId)
        .eq('category', category.value);

      if (checkError) throw checkError;

      if (subStatuses && subStatuses.length > 0) {
        toast({
          title: "Cannot Delete Category",
          description: "This category is being used by sub-statuses. Please reassign or delete those sub-statuses first.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('order_sub_status_categories')
        .delete()
        .eq('company_id', companyId)
        .eq('value', category.value);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
      
      fetchCategories();
      onCategoryChange();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [companyId]);

  return {
    categories,
    editingCategory,
    setEditingCategory,
    isAddDialogOpen,
    setIsAddDialogOpen,
    handleAddCategory,
    handleEditCategory,
    handleToggleActive,
    handleDeleteCategory,
  };
};
