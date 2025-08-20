
import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

interface AttachedPicturesSectionProps {
  pictures: File[];
}

export const AttachedPicturesSection: React.FC<AttachedPicturesSectionProps> = ({
  pictures
}) => {
  const [selectedImage, setSelectedImage] = useState<{ url: string; alt: string } | null>(null);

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
        <h3 className="text-base font-semibold mb-4">Attached Pictures</h3>
        {pictures && pictures.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="flex space-x-3 pb-2" style={{ minWidth: 'max-content' }}>
              {pictures.map((picture, index) => (
                <div key={index} className="flex-shrink-0 w-24 space-y-2">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity">
                    <img 
                      src={URL.createObjectURL(picture)}
                      alt={`Attached garment ${index + 1}`}
                      className="w-full h-full object-cover"
                      onClick={() => handleImageClick(picture, index)}
                    />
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
