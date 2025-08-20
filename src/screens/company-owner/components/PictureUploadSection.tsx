
import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Camera, Upload, X, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface PictureUploadSectionProps {
  pictures: File[];
  onPicturesChange: (pictures: File[]) => void;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  onUploadComplete?: (urls: string[]) => void;
}

export const PictureUploadSection: React.FC<PictureUploadSectionProps> = ({
  pictures,
  onPicturesChange,
  uploading,
  onUploadingChange,
  onUploadComplete
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);

  const handleTakePicture = () => {
    cameraInputRef.current?.click();
  };

  const handleAttachPicture = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    console.log('Files selected:', files.length);
    
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
      const isValidSize = file.size <= 10485760; // 10MB
      
      if (!isValidType) {
        console.error('Invalid file type:', file.type);
        toast({
          title: "Invalid file type",
          description: `${file.name} is not a supported image format`,
          variant: "destructive",
        });
        return false;
      }
      
      if (!isValidSize) {
        console.error('File too large:', file.size);
        toast({
          title: "File too large",
          description: `${file.name} exceeds 10MB limit`,
          variant: "destructive",
        });
        return false;
      }
      
      return true;
    });

    console.log('Valid files:', validFiles.length);
    if (validFiles.length > 0) {
      onPicturesChange([...pictures, ...validFiles]);
      console.log('Total pictures after adding:', pictures.length + validFiles.length);
    }
    
    // Reset the input
    event.target.value = '';
  };

  const removePicture = (index: number) => {
    console.log('Removing picture at index:', index);
    const newPictures = pictures.filter((_, i) => i !== index);
    onPicturesChange(newPictures);
  };

  const handleImageClick = (file: File) => {
    const imageUrl = URL.createObjectURL(file);
    setSelectedImage(imageUrl);
    setShowImageModal(true);
  };

  const closeModal = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }
    setShowImageModal(false);
    setSelectedImage(null);
  };

  const uploadPicturesToStorage = async (): Promise<string[]> => {
    if (pictures.length === 0) {
      console.log('No pictures to upload');
      return [];
    }

    console.log('Starting upload of', pictures.length, 'pictures');
    onUploadingChange(true);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < pictures.length; i++) {
        const file = pictures[i];
        console.log(`Uploading picture ${i + 1}:`, file.name);
        
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `orders/${fileName}`;

        console.log('Upload path:', filePath);

        const { data, error } = await supabase.storage
          .from('order-pictures')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          console.error('Upload error for', file.name, ':', error);
          throw new Error(`Failed to upload ${file.name}: ${error.message}`);
        }

        console.log('Upload successful:', data);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('order-pictures')
          .getPublicUrl(filePath);

        console.log('Public URL:', publicUrl);
        uploadedUrls.push(publicUrl);
      }

      console.log('All uploads completed. URLs:', uploadedUrls);
      
      // Call the callback if provided
      if (onUploadComplete) {
        onUploadComplete(uploadedUrls);
      }
      
      return uploadedUrls;
    } catch (error: any) {
      console.error('Error uploading pictures:', error);
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload pictures",
        variant: "destructive",
      });
      throw error;
    } finally {
      onUploadingChange(false);
    }
  };

  return (
    <>
      <div className="space-y-4">
        <Label className="text-sm font-medium">Order Pictures (Optional)</Label>
        
        <div className="flex space-x-3">
          <Button
            type="button"
            onClick={handleTakePicture}
            disabled={uploading}
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white flex items-center justify-center space-x-2"
          >
            <Camera className="h-4 w-4" />
            <span>Take Picture</span>
          </Button>
          
          <Button
            type="button"
            onClick={handleAttachPicture}
            disabled={uploading}
            variant="outline"
            className="flex-1 border-gray-300 text-gray-900 flex items-center justify-center space-x-2"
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
        {pictures.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-gray-600">{pictures.length} picture(s) selected</p>
            <div className="grid grid-cols-3 gap-3">
              {pictures.map((file, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200 hover:border-gray-300 transition-colors">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Order picture ${index + 1}`}
                      className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => handleImageClick(file)}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleImageClick(file)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={() => removePicture(index)}
                    className="absolute -top-2 -right-2 h-6 w-6"
                    disabled={uploading}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {uploading && (
          <div className="text-center py-4">
            <div className="inline-flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
              <span className="text-sm text-gray-600">Uploading pictures...</span>
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="px-6 py-4">
            <DialogTitle className="flex items-center justify-between">
              Picture Preview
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
                  alt="Picture preview"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Export a custom hook for picture upload functionality
export const usePictureUploadSection = () => {
  const uploadPicturesToStorage = async (pictures: File[]): Promise<string[]> => {
    if (pictures.length === 0) {
      console.log('No pictures to upload');
      return [];
    }

    console.log('Starting upload of', pictures.length, 'pictures');
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < pictures.length; i++) {
        const file = pictures[i];
        console.log(`Uploading picture ${i + 1}:`, file.name);
        
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `orders/${fileName}`;

        console.log('Upload path:', filePath);

        const { data, error } = await supabase.storage
          .from('order-pictures')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          console.error('Upload error for', file.name, ':', error);
          throw new Error(`Failed to upload ${file.name}: ${error.message}`);
        }

        console.log('Upload successful:', data);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('order-pictures')
          .getPublicUrl(filePath);

        console.log('Public URL:', publicUrl);
        uploadedUrls.push(publicUrl);
      }

      console.log('All uploads completed. URLs:', uploadedUrls);
      return uploadedUrls;
    } catch (error: any) {
      console.error('Error uploading pictures:', error);
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload pictures",
        variant: "destructive",
      });
      throw error;
    }
  };

  return { uploadPicturesToStorage };
};
