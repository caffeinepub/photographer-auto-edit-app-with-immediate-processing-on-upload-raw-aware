import { useUserImages } from '../../hooks/useQueries';
import GalleryItem from './GalleryItem';
import { AlertCircle, ImageOff } from 'lucide-react';

interface GalleryProps {
  onSelectImage: (imageId: string) => void;
}

export default function Gallery({ onSelectImage }: GalleryProps) {
  const { data: images, isLoading, error } = useUserImages();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <p className="text-lg font-medium">Failed to load images</p>
          <p className="text-sm text-muted-foreground">Please refresh the page to try again</p>
        </div>
      </div>
    );
  }

  if (!images || images.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
          <ImageOff className="w-12 h-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">No photos yet</p>
          <p className="text-sm text-muted-foreground">Upload your first photo to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <p className="text-sm text-muted-foreground">
          {images.length} {images.length === 1 ? 'photo' : 'photos'}
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {images.map(image => (
          <GalleryItem
            key={image.id}
            image={image}
            onClick={() => onSelectImage(image.id)}
          />
        ))}
      </div>
    </div>
  );
}
