
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, Download, Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface QRCodeModalProps {
  open: boolean;
  onClose: () => void;
  orderNumber: string;
  qrCodeUrl: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  open,
  onClose,
  orderNumber,
  qrCodeUrl
}) => {
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrCodeUrl);
      toast({
        title: "Success",
        description: "Order link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const handleDownloadQR = () => {
    // For now, just copy the link - QR generation would require additional library
    handleCopyLink();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Order #{orderNumber} - Share Link
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* QR Code Placeholder */}
          <div className="flex justify-center py-8">
            <div className="w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <QrCode className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">QR Code</p>
              </div>
            </div>
          </div>

          {/* Order Link */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Order Link:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={qrCodeUrl}
                readOnly
                className="flex-1 px-3 py-2 text-sm border rounded-md bg-gray-50"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="flex items-center gap-1"
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={handleDownloadQR}
              className="flex-1 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download QR
            </Button>
            <Button
              onClick={handleCopyLink}
              className="flex-1 flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
