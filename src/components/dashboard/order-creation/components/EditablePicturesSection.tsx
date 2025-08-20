
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X } from 'lucide-react';
import { ImageModal } from './ImageModal';

interface EditablePicturesSectionProps {
  pictures: File[];
  onPicturesChange: (pictures: File[]) => void;
}

export const EditablePicturesSection: React.FC<EditablePicturesSectionProps> = ({
  pictures,
  onPicturesChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<{ url: string; alt: string } | null>(null);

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

  const handleImageClick = (file: File, index: number) => {
    const imageUrl = URL.createObjectURL(file);
    setSelectedImage({
      url: imageUrl,
      alt: `Attached garment ${index + 1}`
    });
  };

  const handleCloseModal = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.url);
    }
    setSelectedImage(null);
  };

  return (
    <>
      <div className="border-t pt-4">
        <h3 className="text-base font-semibold mb-4">Attached Pictures (Editing)</h3>
        
        {/* Add Picture Buttons */}
        <div className="flex space-x-3 mb-4">
          <Button
            onClick={handleTakePicture}
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white rounded-xl px-6 py-3 font-medium flex items-center justify-center space-x-2"
          >
            <Camera className="h-4 w-4" />
            <span>Take Picture</span>
          </Button>
          
          <Button
            onClick={handleAttachPicture}
            variant="outline"
            className="flex-1 border-gray-300 text-gray-900 rounded-xl px-6 py-3 font-medium flex items-center justify-center space-x-2"
          >
            <Upload className="h-4 w-4" />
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

        {/* Display Pictures */}
        {pictures && pictures.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="flex space-x-3 pb-2" style={{ minWidth: 'max-content' }}>
              {pictures.map((picture, index) => (
                <div key={index} className="flex-shrink-0 w-24 space-y-2">
                  <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity">
                    <img 
                      src={URL.createObjectURL(picture)}
                      alt={`Attached garment ${index + 1}`}
                      className="w-full h-full object-cover"
                      onClick={() => handleImageClick(picture, index)}
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => removePicture(index)}
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                  <button 
                    className="text-sm text-black hover:underline w-full text-center"
                    onClick={() => handleImageClick(picture, index)}
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-sm">
            No pictures attached
          </div>
        )}
      </div>

      {selectedImage && (
        <ImageModal
          isOpen={!!selectedImage}
          onClose={handleCloseModal}
          imageUrl={selectedImage.url}
          altText={selectedImage.alt}
        />
      )}
    </>
  );
};
