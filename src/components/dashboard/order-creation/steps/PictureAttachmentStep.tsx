
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, X } from 'lucide-react';

interface PictureAttachmentStepProps {
  orderData: {
    pictures: File[];
  };
  updateOrderData: (updates: any) => void;
}

export const PictureAttachmentStep: React.FC<PictureAttachmentStepProps> = ({
  orderData,
  updateOrderData
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    updateOrderData({ pictures: [...orderData.pictures, ...files] });
  };

  const removePicture = (index: number) => {
    const newPictures = orderData.pictures.filter((_, i) => i !== index);
    updateOrderData({ pictures: newPictures });
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h3 className="font-semibold text-lg mb-2">Picture Attachment</h3>
        
        <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
          <Camera className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600 mb-2">Attach Picture</p>
          <p className="text-sm text-gray-500 mb-4">Take a picture of the order</p>
          
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-black hover:bg-gray-800 text-white"
          >
            Take Picture
          </Button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {orderData.pictures.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Attached Pictures</h4>
          <div className="grid grid-cols-2 gap-3">
            {orderData.pictures.map((file, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Order picture ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => removePicture(index)}
                  className="absolute -top-2 -right-2 h-6 w-6"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
