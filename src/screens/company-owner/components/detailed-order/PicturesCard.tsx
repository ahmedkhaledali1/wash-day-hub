
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, Eye, X } from 'lucide-react';

interface PicturesCardProps {
  order: any;
}

export const PicturesCard: React.FC<PicturesCardProps> = ({ order }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);

  console.log('PicturesCard - order data:', order);
  console.log('PicturesCard - pictures_urls field:', order?.pictures_urls);

  // Handle different possible data structures
  const pictureUrls = order?.pictures_urls || order?.pictures || [];
  
  console.log('PicturesCard - processed pictureUrls:', pictureUrls);

  if (!Array.isArray(pictureUrls) || pictureUrls.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Attached Pictures
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Camera className="mx-auto h-12 w-12 text-gray-300 mb-2" />
            <p>No pictures attached to this order</p>
            <p className="text-xs mt-2">Debug: pictures_urls = {JSON.stringify(order?.pictures_urls)}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleImageClick = (url: string) => {
    console.log('Opening image:', url);
    setSelectedImage(url);
    setShowImageModal(true);
  };

  const closeModal = () => {
    setShowImageModal(false);
    setSelectedImage(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Attached Pictures ({pictureUrls.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
            {pictureUrls.map((url: string, index: number) => {
              console.log(`Rendering image ${index}:`, url);
              return (
                <div key={index} className="relative group">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200 hover:border-gray-300 transition-colors">
                    <img 
                      src={url} 
                      alt={`Order picture ${index + 1}`}
                      className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleImageClick(url)}
                      onLoad={() => console.log(`Image ${index} loaded successfully`)}
                      onError={(e) => {
                        console.error(`Image ${index} failed to load:`, url);
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMiAxNkM4LjY4NjI5IDE2IDYgMTMuMzEzNyA2IDEwQzYgNi42ODYyOSA4LjY4NjI5IDQgMTIgNEMxNS4zMTM3IDQgMTggNi42ODYyOSAxOCAxMEMxOCAxMy4zMTM3IDE1LjMxMzcgMTYgMTIgMTZaIiBzdHJva2U9IiM5Q0E0QUYiIHN0cm9rZS13aWR0aD0iMiIvPgo8cGF0aCBkPSJNMTIgMTJIMTIuMDEiIHN0cm9rZT0iIzlDQTRBRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPC9zdmc+';
                        e.currentTarget.className = 'w-full h-full object-contain p-4';
                      }}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleImageClick(url)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Image Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4">
            <DialogTitle className="flex items-center justify-between">
              Order Picture
              <Button
                variant="ghost"
                size="icon"
                onClick={closeModal}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-6">
            {selectedImage && (
              <div className="max-h-[70vh] overflow-auto">
                <img
                  src={selectedImage}
                  alt="Enlarged order picture"
                  className="w-full h-auto rounded-lg"
                  onError={(e) => {
                    console.error('Modal image failed to load:', selectedImage);
                  }}
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
