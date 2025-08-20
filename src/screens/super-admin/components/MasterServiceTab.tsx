
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Edit } from 'lucide-react';
import { MasterServiceItemCard } from './MasterServiceItemCard';
import { MasterServiceItemForm } from './MasterServiceItemForm';

interface MasterServiceTabProps {
  service: any;
  items: any[];
  onEditService: (service: any) => void;
  onRefresh: () => void;
}

export const MasterServiceTab: React.FC<MasterServiceTabProps> = ({
  service,
  items,
  onEditService,
  onRefresh
}) => {
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setShowItemForm(true);
  };

  const handleItemFormClose = () => {
    setShowItemForm(false);
    setEditingItem(null);
    onRefresh();
  };

  if (showItemForm) {
    return (
      <MasterServiceItemForm
        categoryId={service.id}
        item={editingItem}
        onClose={handleItemFormClose}
        onBack={handleItemFormClose}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{service.name}</h3>
          <p className="text-sm text-gray-600">{items.length} items</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => onEditService(service)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Category
          </Button>
          <Button size="sm" onClick={() => setShowItemForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <MasterServiceItemCard
            key={item.id}
            item={item}
            onEdit={handleEditItem}
            onRefresh={onRefresh}
          />
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No items in this service category.</p>
          <p className="text-sm">Click "Add Item" to get started.</p>
        </div>
      )}
    </div>
  );
};
