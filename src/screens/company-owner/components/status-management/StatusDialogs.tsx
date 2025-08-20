
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Shield } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];

interface StatusDialogsProps {
  editingStatus: OrderStatus | null;
  setEditingStatus: (status: OrderStatus | null) => void;
  onEditStatus: (status: OrderStatus) => void;
  colorOnlyMode?: boolean;
}

const predefinedColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
  '#EC4899', '#14B8A6', '#F97316', '#84CC16', '#6366F1'
];

export const StatusDialogs: React.FC<StatusDialogsProps> = ({
  editingStatus,
  setEditingStatus,
  onEditStatus,
  colorOnlyMode = false
}) => {
  return (
    <>
      {/* Edit Status Dialog */}
      <Dialog open={!!editingStatus} onOpenChange={() => setEditingStatus(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Edit Status Color
            </DialogTitle>
          </DialogHeader>
          {editingStatus && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <p className="text-sm text-blue-800 font-medium">Main Order Status</p>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  You can only modify the color. Status names are standardized.
                </p>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div 
                  className="w-6 h-6 rounded-full border-2 border-gray-300" 
                  style={{ backgroundColor: editingStatus.color }}
                />
                <div>
                  <p className="font-medium">{editingStatus.name}</p>
                  <Badge variant="secondary" className="text-xs mt-1">
                    <Shield className="h-3 w-3 mr-1" />
                    System Status
                  </Badge>
                </div>
              </div>

              <div>
                <Label>Status Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full border-2 ${
                        editingStatus.color === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setEditingStatus({
                        ...editingStatus,
                        color: color
                      })}
                    />
                  ))}
                </div>
              </div>
              <Button onClick={() => onEditStatus(editingStatus)} className="w-full">
                Update Color
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
