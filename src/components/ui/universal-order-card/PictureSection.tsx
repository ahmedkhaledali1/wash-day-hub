
import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PictureSectionProps {
  pictures: string[] | null;
  showActions: boolean;
  selectedImageIndex: number | null;
  onCloseModal: () => void;
  setSelectedImageIndex: (index: number | null) => void;
}

export const PictureSection: React.FC<PictureSectionProps> = ({
  pictures,
  showActions,
  selectedImageIndex,
  onCloseModal,
  setSelectedImageIndex
}) => {
  if (!pictures || pictures.length === 0 || !showActions) {
    return null;
  }

  const handlePrevious = () => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedImageIndex !== null && selectedImageIndex < pictures.length - 1) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  };

  const currentImage = selectedImageIndex !== null ? pictures[selectedImageIndex] : null;

  return (
    <Dialog open={selectedImageIndex !== null} onOpenChange={onCloseModal}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseModal}
            className="absolute right-2 top-2 z-10 bg-black/20 hover:bg-black/40 text-white rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>

          {currentImage && (
            <img
              src={currentImage}
              alt={`Order picture ${(selectedImageIndex || 0) + 1}`}
              className="w-full h-auto max-h-[85vh] object-contain rounded-lg"
            />
          )}

          {/* Navigation Buttons */}
          {pictures.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                disabled={selectedImageIndex === 0}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/20 hover:bg-black/40 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                disabled={selectedImageIndex === pictures.length - 1}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/20 hover:bg-black/40 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              {/* Picture Counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                {(selectedImageIndex || 0) + 1} / {pictures.length}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
