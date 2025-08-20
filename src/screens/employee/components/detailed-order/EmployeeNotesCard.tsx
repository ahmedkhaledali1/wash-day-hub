
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, AlertTriangle, ExternalLink } from 'lucide-react';

interface EmployeeNotesCardProps {
  notes: {
    customer_notes: string | null;
    employee_notes: string | null;
    cancellation_reason?: string | null;
    cancellation_attachments?: string[] | null;
  };
}

export const EmployeeNotesCard: React.FC<EmployeeNotesCardProps> = ({ notes }) => {
  const hasNotes = notes.customer_notes || notes.employee_notes;
  const hasCancellation = notes.cancellation_reason || (notes.cancellation_attachments && notes.cancellation_attachments.length > 0);
  
  if (!hasNotes && !hasCancellation) {
    return null;
  }

  const openAttachment = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageSquare className="h-5 w-5" />
          Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {notes.customer_notes && (
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-2">Customer Notes:</h4>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{notes.customer_notes}</p>
            </div>
          </div>
        )}
        {notes.employee_notes && (
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-2">Employee Notes:</h4>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{notes.employee_notes}</p>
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
            
            {notes.cancellation_reason && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-3">
                <p className="text-sm text-red-800 whitespace-pre-wrap">
                  {notes.cancellation_reason}
                </p>
              </div>
            )}
            
            {notes.cancellation_attachments && notes.cancellation_attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600">Cancellation Attachments:</p>
                <div className="space-y-2">
                  {notes.cancellation_attachments.map((url: string, index: number) => (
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
