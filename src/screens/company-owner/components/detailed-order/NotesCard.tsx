
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, AlertTriangle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NotesCardProps {
  order: any;
}

export const NotesCard: React.FC<NotesCardProps> = ({ order }) => {
  const hasNotes = order.notes || order.employee_notes;
  const hasCancellation = order.cancellation_reason || (order.cancellation_attachments && order.cancellation_attachments.length > 0);
  
  if (!hasNotes && !hasCancellation) return null;

  const openAttachment = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Regular Notes */}
        {order.notes && (
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">Order Notes</p>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{order.notes}</p>
            </div>
          </div>
        )}
        
        {order.employee_notes && (
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">Employee Notes</p>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{order.employee_notes}</p>
            </div>
          </div>
        )}

        {/* Cancellation Information */}
        {hasCancellation && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <p className="text-sm font-medium text-red-600">Cancellation Details</p>
            </div>
            
            {order.cancellation_reason && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-3">
                <p className="text-sm text-red-800 whitespace-pre-wrap">
                  {order.cancellation_reason}
                </p>
              </div>
            )}
            
            {order.cancellation_attachments && order.cancellation_attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600">Cancellation Attachments:</p>
                <div className="space-y-2">
                  {order.cancellation_attachments.map((url: string, index: number) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => openAttachment(url)}
                      className="flex items-center gap-2 h-8 text-xs"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View Attachment {index + 1}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
