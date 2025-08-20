
import React from 'react';
import { Package, Image } from 'lucide-react';

interface OrderIconProps {
  hasImages: boolean;
  picturesCount: number;
  showActions: boolean;
  onPackageClick: (e: React.MouseEvent) => void;
}

export const OrderIcon: React.FC<OrderIconProps> = ({
  hasImages,
  picturesCount,
  showActions,
  onPackageClick
}) => {
  return (
    <div className="flex flex-col items-center gap-2 flex-shrink-0">
      <div 
        className={`w-10 h-10 bg-muted rounded-lg flex items-center justify-center overflow-hidden ${hasImages && showActions ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
        onClick={onPackageClick}
        title={hasImages ? `View ${picturesCount} picture${picturesCount !== 1 ? 's' : ''}` : undefined}
      >
        {hasImages ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <Image className="h-4 w-4 text-muted-foreground" />
            {picturesCount > 1 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {picturesCount}
              </span>
            )}
          </div>
        ) : (
          <Package className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
    </div>
  );
};
