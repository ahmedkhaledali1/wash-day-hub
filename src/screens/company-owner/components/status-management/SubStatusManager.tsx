
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import CategoryManager from './CategoryManager';
import SortableSubStatusItem from './SortableSubStatusItem';
import SubStatusForm from './SubStatusForm';
import { useSubStatusManagement } from './useSubStatusManagement';

type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

interface SubStatusManagerProps {
  subStatuses: OrderSubStatus[];
  onUpdate: () => void;
  companyId: string;
}

const SubStatusManager: React.FC<SubStatusManagerProps> = ({ subStatuses, onUpdate, companyId }) => {
  const {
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
  } = useSubStatusManagement(subStatuses, onUpdate, companyId);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Group sub-statuses by category
  const groupedSubStatuses = subStatuses.reduce((acc, subStatus) => {
    if (!acc[subStatus.category]) {
      acc[subStatus.category] = [];
    }
    acc[subStatus.category].push(subStatus);
    return acc;
  }, {} as Record<string, OrderSubStatus[]>);

  return (
    <div className="space-y-6">
      <CategoryManager 
        companyId={companyId} 
        onCategoryChange={fetchAvailableCategories}
      />

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Sub-Statuses</CardTitle>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Sub-Status
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(groupedSubStatuses).map(([category, categorySubStatuses]) => (
              <div key={category} className="space-y-2">
                <h3 className="font-semibold text-lg capitalize border-b pb-2">
                  {category.replace('_', ' ')} Category
                </h3>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={categorySubStatuses} strategy={verticalListSortingStrategy}>
                    {categorySubStatuses.map((subStatus) => (
                      <SortableSubStatusItem
                        key={subStatus.id}
                        subStatus={subStatus}
                        onEdit={setEditingSubStatus}
                        onToggleVisibility={handleToggleVisibility}
                        onDelete={handleDeleteSubStatus}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Sub-Status Dialog */}
      <SubStatusForm
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        subStatus={null}
        availableCategories={availableCategories}
        onSubmit={handleAddSubStatus}
        title="Add New Sub-Status"
        submitLabel="Add Sub-Status"
      />

      {/* Edit Sub-Status Dialog */}
      <SubStatusForm
        isOpen={!!editingSubStatus}
        onOpenChange={() => setEditingSubStatus(null)}
        subStatus={editingSubStatus}
        availableCategories={availableCategories}
        onSubmit={handleEditSubStatus}
        title="Edit Sub-Status"
        submitLabel="Update Sub-Status"
      />
    </div>
  );
};

export default SubStatusManager;
