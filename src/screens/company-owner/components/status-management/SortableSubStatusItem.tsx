
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Edit, Trash2, Eye, EyeOff, GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Database } from '@/integrations/supabase/types';

type OrderSubStatus = Database['public']['Tables']['order_sub_statuses']['Row'];

interface SortableSubStatusItemProps {
  subStatus: OrderSubStatus;
  onEdit: (subStatus: OrderSubStatus) => void;
  onToggleVisibility: (id: string, isVisible: boolean) => void;
  onDelete: (id: string) => void;
}

const SortableSubStatusItem: React.FC<SortableSubStatusItemProps> = ({
  subStatus,
  onEdit,
  onToggleVisibility,
  onDelete
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: subStatus.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="mb-2">
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <div {...listeners} className="cursor-grab hover:cursor-grabbing">
              <GripVertical className="h-4 w-4 text-gray-400" />
            </div>
            <div 
              className="w-4 h-4 rounded-full border-2 border-gray-300" 
              style={{ backgroundColor: subStatus.color }}
            />
            <div>
              <div className="flex items-center space-x-2">
                <p className="font-medium">{subStatus.name}</p>
                <Badge variant="secondary" className="text-xs">
                  {subStatus.category}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 capitalize">
                {subStatus.category.replace('_', ' ')} category
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={subStatus.is_visible}
              onCheckedChange={(checked) => onToggleVisibility(subStatus.id, checked)}
            />
            {subStatus.is_visible ? (
              <Eye className="h-4 w-4 text-green-600" />
            ) : (
              <EyeOff className="h-4 w-4 text-gray-400" />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(subStatus)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Sub-Status</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{subStatus.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(subStatus.id)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SortableSubStatusItem;
