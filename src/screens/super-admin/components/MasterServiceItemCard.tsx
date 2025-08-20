
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface MasterServiceItemCardProps {
  item: any;
  onEdit: (item: any) => void;
  onRefresh: () => void;
}

export const MasterServiceItemCard: React.FC<MasterServiceItemCardProps> = ({
  item,
  onEdit,
  onRefresh
}) => {
  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this master item? This will affect all companies that seed from this data.')) {
      try {
        await supabase
          .from('master_service_items')
          .delete()
          .eq('id', item.id);
        onRefresh();
      } catch (error) {
        console.error('Error deleting master item:', error);
      }
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">{item.icon || '📦'}</div>
            <div>
              <CardTitle className="text-sm">{item.name}</CardTitle>
              <CardDescription className="text-xs">
                JOD {Number(item.price).toFixed(2)}
              </CardDescription>
            </div>
          </div>
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(item)}
              className="h-8 w-8 p-0"
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Order: {item.display_order}</span>
          <span className={item.active ? 'text-green-600' : 'text-red-600'}>
            {item.active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};
