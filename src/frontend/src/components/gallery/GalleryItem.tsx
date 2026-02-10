import { useState, useEffect } from 'react';
import type { ImageRecord } from '../../backend';
import { getStatusMessage } from '../../lib/userMessages';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface GalleryItemProps {
  image: ImageRecord;
  onClick: () => void;
}

export default function GalleryItem({ image, onClick }: GalleryItemProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadImage = async () => {
      try {
        // Use processed image if available, otherwise use original (for non-RAW)
        const blob = image.processed || (!image.isRaw ? image.original : null);
        
        if (blob) {
          const url = blob.getDirectURL();
          if (mounted) {
            setImageUrl(url);
          }
        }
      } catch (error) {
        console.error('Failed to load image:', error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadImage();

    return () => {
      mounted = false;
    };
  }, [image]);

  const statusMessage = getStatusMessage(
    image.processingComplete,
    image.processingError,
    image.isRaw
  );

  const showProcessing = !image.processingComplete && !image.processingError;
  const showError = !!image.processingError;
  const showSuccess = image.processingComplete && !image.processingError && !image.isRaw;

  return (
    <Card
      className="group cursor-pointer overflow-hidden hover:shadow-soft transition-all"
      onClick={onClick}
    >
      <div className="aspect-square relative bg-muted">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : imageUrl ? (
          <img
            src={imageUrl}
            alt="Photo"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-xs text-muted-foreground">
              {image.isRaw ? 'RAW preview unavailable' : 'Preview unavailable'}
            </p>
          </div>
        )}

        {/* Status Overlay */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          {image.isRaw && (
            <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
              RAW
            </Badge>
          )}
          
          <div className="flex-1" />

          {showProcessing && (
            <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              Processing
            </Badge>
          )}

          {showSuccess && image.processed && (
            <Badge variant="secondary" className="bg-green-500/90 text-white backdrop-blur-sm gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Edited
            </Badge>
          )}

          {showError && (
            <Badge variant="destructive" className="bg-destructive/90 backdrop-blur-sm gap-1">
              <AlertCircle className="w-3 h-3" />
              Failed
            </Badge>
          )}
        </div>
      </div>

      <div className="p-3 space-y-1">
        <p className="text-sm font-medium truncate">Photo {image.id.slice(0, 8)}</p>
        <p className="text-xs text-muted-foreground">{statusMessage}</p>
      </div>
    </Card>
  );
}
