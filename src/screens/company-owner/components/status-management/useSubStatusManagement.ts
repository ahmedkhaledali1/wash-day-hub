
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Database } from '@/integrations/supabase/types';
import { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

export const useSubStatusManagement = (
  subStatuses: OrderSubStatus[],
  onUpdate: () => void,
  companyId: string
) => {
  const [editingSubStatus, setEditingSubStatus] = useState<OrderSubStatus | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchAvailableCategories();
  }, [companyId]);

  const fetchAvailableCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('order_sub_status_categories')
        .select('value, label')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('label');

      if (error) throw error;

      const categories = data?.map(cat => cat.value) || [];
      setAvailableCategories(categories);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      // Fallback to existing categories from sub-statuses if category table is empty
      const uniqueCategories = [...new Set(subStatuses.map(ss => ss.category))];
      setAvailableCategories(uniqueCategories);
    }
  };

  const validateCategoryExists = async (categoryValue: string) => {
    const { data, error } = await supabase
      .from('order_sub_status_categories')
      .select('id')
      .eq('company_id', companyId)
      .eq('value', categoryValue)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      // Create the category if it doesn't exist
      const categoryLabel = categoryValue.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
      const { error: insertError } = await supabase
        .from('order_sub_status_categories')
        .insert({
          company_id: companyId,
          value: categoryValue,
          label: categoryLabel,
          is_active: true
        });

      if (insertError) {
        console.error('Error creating category:', insertError);
        throw new Error('Failed to create category');
      }
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = subStatuses.findIndex(item => item.id === active.id);
      const newIndex = subStatuses.findIndex(item => item.id === over?.id);
      
      const newSubStatuses = arrayMove(subStatuses, oldIndex, newIndex);
      
      try {
        const updates = newSubStatuses.map((subStatus, index) => ({
          id: subStatus.id,
          display_order: index
        }));

        for (const update of updates) {
          const { error } = await supabase
            .from('order_sub_statuses')
            .update({ display_order: update.display_order })
            .eq('id', update.id);

          if (error) throw error;
        }

        toast({
          title: "Success",
          description: "Sub-status order updated successfully",
        });
        onUpdate();
      } catch (error: any) {
        console.error('Error updating order:', error);
        toast({
          title: "Error",
          description: "Failed to update sub-status order",
          variant: "destructive",
        });
      }
    }
  };

  const handleAddSubStatus = async (data: { name: string; category: string; color: string }) => {
    const slug = data.name.toLowerCase().replace(/\s+/g, '_');
    
    try {
      // Ensure the category exists
      await validateCategoryExists(data.category);

      const { error } = await supabase
        .from('order_sub_statuses')
        .insert({
          company_id: companyId,
          name: data.name,
          slug: slug,
          category: data.category,
          color: data.color,
          display_order: subStatuses.length,
          is_visible: true,
          is_system_default: false
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Sub-status added successfully",
      });
      
      setIsAddDialogOpen(false);
      onUpdate();
      fetchAvailableCategories(); // Refresh categories
    } catch (error: any) {
      console.error('Error adding sub-status:', error);
      toast({
        title: "Error",
        description: "Failed to add sub-status",
        variant: "destructive",
      });
    }
  };

  const handleEditSubStatus = async (data: { name: string; category: string; color: string }) => {
    if (!editingSubStatus) return;

    try {
      // Ensure the category exists
      await validateCategoryExists(data.category);

      const { error } = await supabase
        .from('order_sub_statuses')
        .update({
          name: data.name,
          category: data.category,
          color: data.color
        })
        .eq('id', editingSubStatus.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Sub-status updated successfully",
      });
      
      setEditingSubStatus(null);
      onUpdate();
      fetchAvailableCategories(); // Refresh categories
    } catch (error: any) {
      console.error('Error updating sub-status:', error);
      toast({
        title: "Error",
        description: "Failed to update sub-status",
        variant: "destructive",
      });
    }
  };

  const handleToggleVisibility = async (id: string, isVisible: boolean) => {
    try {
      const { error } = await supabase
        .from('order_sub_statuses')
        .update({ is_visible: isVisible })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Sub-status ${isVisible ? 'shown' : 'hidden'} successfully`,
      });
      onUpdate();
    } catch (error: any) {
      console.error('Error toggling visibility:', error);
      toast({
        title: "Error",
        description: "Failed to update sub-status visibility",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSubStatus = async (id: string) => {
    try {
      const { error } = await supabase
        .from('order_sub_statuses')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Sub-status deleted successfully",
      });
      onUpdate();
    } catch (error: any) {
      console.error('Error deleting sub-status:', error);
      toast({
        title: "Error",
        description: "Failed to delete sub-status",
        variant: "destructive",
      });
    }
  };

  return {
    editingSubStatus,
    setEditingSubStatus,
    isAddDialogOpen,
    setIsAddDialogOpen,
    availableCategories,
    fetchAvailableCategories,
    handleDragEnd,
    handleAddSubStatus,
    handleEditSubStatus,
    handleToggleVisibility,
    handleDeleteSubStatus,
  };
};
