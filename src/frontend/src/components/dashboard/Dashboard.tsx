import { useState } from 'react';
import UploadPanel from '../upload/UploadPanel';
import Gallery from '../gallery/Gallery';
import PhotoDetailView from '../detail/PhotoDetailView';

export default function Dashboard() {
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  return (
    <main className="container py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Your Photos</h1>
        <p className="text-muted-foreground">
          Upload photos to automatically enhance them. RAW files are stored securely.
        </p>
      </div>

      <UploadPanel />
      
      <Gallery onSelectImage={setSelectedImageId} />

      {selectedImageId && (
        <PhotoDetailView
          imageId={selectedImageId}
          onClose={() => setSelectedImageId(null)}
        />
      )}
    </main>
  );
}
