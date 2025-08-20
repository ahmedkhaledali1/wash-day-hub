
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Edit, GripVertical, Eye, EyeOff, Lock, Shield } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];

interface SortableStatusItemProps {
  status: OrderStatus;
  onEdit: (status: OrderStatus) => void;
  onToggleVisibility: (id: string, isVisible: boolean) => void;
  onDelete: (id: string) => void;
}

export const SortableStatusItem: React.FC<SortableStatusItemProps> = ({
  status,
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
  } = useSortable({ id: status.id });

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
              style={{ backgroundColor: status.color }}
            />
            <div className="flex items-center space-x-2">
              <div>
                <div className="flex items-center space-x-2">
                  <p className="font-medium">{status.name}</p>
                  <Badge variant="secondary" className="text-xs">
                    <Shield className="h-3 w-3 mr-1" />
                    System Status
                  </Badge>
                </div>
                <p className="text-sm text-gray-500">
                  Standardized across all companies
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={status.is_visible}
              onCheckedChange={(checked) => onToggleVisibility(status.id, checked)}
              disabled={status.is_system_default}
            />
            {status.is_visible ? (
              <Eye className="h-4 w-4 text-green-600" />
            ) : (
              <EyeOff className="h-4 w-4 text-gray-400" />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(status)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <div className="w-9 h-9 flex items-center justify-center" title="System status - Cannot be deleted">
              <Lock className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
