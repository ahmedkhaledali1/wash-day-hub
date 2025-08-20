
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X } from 'lucide-react';

interface PictureAttachmentSectionProps {
  pictures: File[];
  onPicturesChange: (pictures: File[]) => void;
}

export const PictureAttachmentSection: React.FC<PictureAttachmentSectionProps> = ({
  pictures,
  onPicturesChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleTakePicture = () => {
    cameraInputRef.current?.click();
  };

  const handleAttachPicture = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    onPicturesChange([...pictures, ...files]);
  };

  const removePicture = (index: number) => {
    const newPictures = pictures.filter((_, i) => i !== index);
    onPicturesChange(newPictures);
  };

  return (
    <div>
      <h3 className="font-semibold text-lg mb-4 text-gray-900">Picture Attachment</h3>
      
      <div className="space-y-4">
        <div className="flex space-x-3">
          <Button
            onClick={handleTakePicture}
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white rounded-xl px-6 py-4 font-medium flex items-center justify-center space-x-2"
          >
            <Camera className="h-5 w-5" />
            <span>Take Picture</span>
          </Button>
          
          <Button
            onClick={handleAttachPicture}
            variant="outline"
            className="flex-1 border-gray-300 text-gray-900 rounded-xl px-6 py-4 font-medium flex items-center justify-center space-x-2"
          >
            <Upload className="h-5 w-5" />
            <span>Attach Picture</span>
          </Button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Display uploaded pictures */}
        {pictures.length > 0 && (
          <div className="overflow-x-auto mt-4">
            <div className="flex space-x-3 pb-2" style={{ minWidth: 'max-content' }}>
              {pictures.map((file, index) => (
                <div key={index} className="flex-shrink-0 w-32 relative">
                  <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Order picture ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    size="icon"
                    variant="destructive"
                    onClick={() => removePicture(index)}
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
