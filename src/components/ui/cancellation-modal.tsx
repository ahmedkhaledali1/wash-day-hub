
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { SimpleFileInput } from '@/components/ui/simple-file-input';
import { Camera, Paperclip, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CancellationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string, attachments: string[]) => void;
  orderNumber: string;
  loading?: boolean;
}

export const CancellationModal: React.FC<CancellationModalProps> = ({
  open,
  onClose,
  onConfirm,
  orderNumber,
  loading = false
}) => {
  const [reason, setReason] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `cancellation-${orderNumber}-${Date.now()}.${fileExt}`;
      const filePath = `cancellations/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('order-pictures')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('order-pictures')
        .getPublicUrl(filePath);

      setAttachments(prev => [...prev, publicUrl]);
      
      toast({
        title: "File uploaded",
        description: "Attachment added successfully",
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleConfirm = () => {
    if (!reason.trim()) {
      toast({
        title: "Reason required",
        description: "Please provide a reason for cancellation",
        variant: "destructive",
      });
      return;
    }
    
    onConfirm(reason.trim(), attachments);
  };

  const handleClose = () => {
    setReason('');
    setAttachments([]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel Order {orderNumber}</DialogTitle>
          <DialogDescription>
            Please provide a reason for cancelling this order. You can optionally attach documents or images.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Cancellation Reason *</Label>
            <Textarea
              id="reason"
              placeholder="Please explain why this order is being cancelled..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Attachments (Optional)</Label>
            <div className="flex gap-2">
              <SimpleFileInput
                onFileSelect={handleFileUpload}
                accept="image/*,.pdf,.doc,.docx"
                disabled={uploading}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  className="flex items-center gap-2"
                >
                  <Paperclip className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Attach File'}
                </Button>
              </SimpleFileInput>
              
              <SimpleFileInput
                onFileSelect={handleFileUpload}
                accept="image/*"
                capture="environment"
                disabled={uploading}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  className="flex items-center gap-2"
                >
                  <Camera className="h-4 w-4" />
                  Take Photo
                </Button>
              </SimpleFileInput>
            </div>
            
            {attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Attached files:</p>
                {attachments.map((url, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm truncate">Attachment {index + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAttachment(index)}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!reason.trim() || loading}
            variant="destructive"
          >
            {loading ? 'Cancelling...' : 'Cancel Order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
