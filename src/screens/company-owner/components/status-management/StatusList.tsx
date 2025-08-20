
import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Shield } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableStatusItem } from './SortableStatusItem';
import { StatusDialogs } from './StatusDialogs';

type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];

interface StatusListProps {
  statuses: OrderStatus[];
  onUpdate: () => void;
  companyId: string;
}

const StatusList: React.FC<StatusListProps> = ({ statuses, onUpdate, companyId }) => {
  const [editingStatus, setEditingStatus] = useState<OrderStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = statuses.findIndex(item => item.id === active.id);
      const newIndex = statuses.findIndex(item => item.id === over?.id);
      
      const newStatuses = arrayMove(statuses, oldIndex, newIndex);
      
      try {
        const updates = newStatuses.map((status, index) => ({
          id: status.id,
          display_order: index
        }));

        for (const update of updates) {
          const { error } = await supabase
            .from('order_statuses')
            .update({ display_order: update.display_order })
            .eq('id', update.id);

          if (error) throw error;
        }

        toast({
          title: "Success",
          description: "Status order updated successfully",
        });
        onUpdate();
      } catch (error: any) {
        console.error('Error updating order:', error);
        toast({
          title: "Error",
          description: "Failed to update status order",
          variant: "destructive",
        });
      }
    }
  };

  const handleToggleVisibility = async (id: string, isVisible: boolean) => {
    const status = statuses.find(s => s.id === id);
    
    if (status?.is_system_default && !isVisible) {
      toast({
        title: "Cannot Hide System Default",
        description: "System default statuses must remain visible to employees",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('order_statuses')
        .update({ is_visible: isVisible })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Status ${isVisible ? 'shown' : 'hidden'} successfully`,
      });
      onUpdate();
    } catch (error: any) {
      console.error('Error toggling visibility:', error);
      toast({
        title: "Error",
        description: "Failed to update status visibility",
        variant: "destructive",
      });
    }
  };

  const handleEditStatus = async (updatedStatus: OrderStatus) => {
    try {
      // Only allow color updates for main statuses
      const { error } = await supabase
        .from('order_statuses')
        .update({ color: updatedStatus.color })
        .eq('id', updatedStatus.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Status color updated successfully",
      });
      
      setEditingStatus(null);
      onUpdate();
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteStatus = async (id: string) => {
    const status = statuses.find(s => s.id === id);
    
    if (status?.is_system_default) {
      toast({
        title: "Cannot Delete System Default",
        description: "System default statuses cannot be deleted",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('order_statuses')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Status deleted successfully",
      });
      onUpdate();
    } catch (error: any) {
      console.error('Error deleting status:', error);
      toast({
        title: "Error",
        description: "Failed to delete status",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-600">
            Main order statuses are standardized across all companies. You can only modify colors and visibility.
          </p>
          <p className="text-xs text-blue-600 mt-1">
            <Shield className="inline h-3 w-3 mr-1" />
            System defaults ensure consistency across your business operations
          </p>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={statuses} strategy={verticalListSortingStrategy}>
          {statuses.map((status) => (
            <SortableStatusItem
              key={status.id}
              status={status}
              onEdit={setEditingStatus}
              onToggleVisibility={handleToggleVisibility}
              onDelete={handleDeleteStatus}
            />
          ))}
        </SortableContext>
      </DndContext>

      <StatusDialogs
        editingStatus={editingStatus}
        setEditingStatus={setEditingStatus}
        onEditStatus={handleEditStatus}
        colorOnlyMode={true}
      />
    </div>
  );
};

export default StatusList;
