import { useState, useEffect } from 'react';
import { useGetSpecificImage } from '../../hooks/useQueries';
import { getStatusMessage, RAW_MESSAGES } from '../../lib/userMessages';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Download, Loader2, AlertCircle, Info } from 'lucide-react';
import { toast } from 'sonner';

interface PhotoDetailViewProps {
  imageId: string;
  onClose: () => void;
}

export default function PhotoDetailView({ imageId, onClose }: PhotoDetailViewProps) {
  const { data: image, isLoading } = useGetSpecificImage(imageId);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!image) return;

    const blob = image.processed || (!image.isRaw ? image.original : null);
    if (blob) {
      setPreviewUrl(blob.getDirectURL());
    }
  }, [image]);

  const handleDownload = async (type: 'original' | 'edited') => {
    if (!image) return;

    try {
      const blob = type === 'original' ? image.original : image.processed;
      if (!blob) {
        toast.error('File not available');
        return;
      }

      const url = blob.getDirectURL();
      const link = document.createElement('a');
      link.href = url;
      link.download = `photo-${image.id}-${type}.${image.isRaw ? 'raw' : 'jpg'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`${type === 'original' ? 'Original' : 'Edited'} file downloaded`);
    } catch (error) {
      toast.error('Download failed');
    }
  };

  if (isLoading) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!image) {
    return null;
  }

  const statusMessage = getStatusMessage(
    image.processingComplete,
    image.processingError,
    image.isRaw
  );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Photo Details
            {image.isRaw && (
              <Badge variant="secondary">RAW</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Preview */}
          <div className="aspect-video relative bg-muted rounded-lg overflow-hidden">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Photo preview"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <AlertCircle className="w-12 h-12 text-muted-foreground mb-3" />
                <p className="font-medium mb-1">Preview Unavailable</p>
                <p className="text-sm text-muted-foreground">
                  {image.isRaw
                    ? RAW_MESSAGES.noPreview
                    : 'Unable to display preview'}
                </p>
              </div>
            )}
          </div>

          {/* RAW Info */}
          {image.isRaw && (
            <div className="flex gap-3 p-4 rounded-lg bg-muted/50 text-sm">
              <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium">RAW File Information</p>
                <p className="text-muted-foreground text-xs">
                  {RAW_MESSAGES.noEdit}
                </p>
              </div>
            </div>
          )}

          {/* Status */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Status</h3>
            <div className="flex items-center gap-2">
              {!image.processingComplete && !image.processingError && (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              )}
              <p className="text-sm text-muted-foreground">{statusMessage}</p>
            </div>
          </div>

          <Separator />

          {/* Download Actions */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Downloads</h3>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => handleDownload('original')}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Download Original
              </Button>

              {image.processed && (
                <Button
                  onClick={() => handleDownload('edited')}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Edited
                </Button>
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Information</h3>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted-foreground">ID</dt>
              <dd className="font-mono text-xs">{image.id}</dd>
              
              <dt className="text-muted-foreground">Format</dt>
              <dd>{image.isRaw ? 'RAW' : 'Standard Image'}</dd>
              
              <dt className="text-muted-foreground">Processing</dt>
              <dd>{image.processingComplete ? 'Complete' : 'In Progress'}</dd>
              
              {image.processed && (
                <>
                  <dt className="text-muted-foreground">Edited Version</dt>
                  <dd>Available</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
