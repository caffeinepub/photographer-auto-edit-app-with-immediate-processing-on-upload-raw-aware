import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ImageRecord } from '../backend';
import { ExternalBlob } from '../backend';

export function useUserImages() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ImageRecord[]>({
    queryKey: ['userImages'],
    queryFn: async () => {
      if (!actor) return [];
      const images = await actor.getUserImages();
      // Sort newest first (reverse order since backend sorts by id)
      return images.reverse();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000, // Poll every 5 seconds for processing updates
  });
}

export function useUploadImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      file,
      isRaw,
      onProgress,
    }: {
      id: string;
      file: File;
      isRaw: boolean;
      onProgress?: (percentage: number) => void;
    }) => {
      if (!actor) throw new Error('Actor not available');

      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      
      let blob = ExternalBlob.fromBytes(bytes);
      if (onProgress) {
        blob = blob.withUploadProgress(onProgress);
      }

      await actor.uploadImage(id, blob, isRaw);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userImages'] });
    },
  });
}

export function useGetSpecificImage(imageId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ImageRecord | null>({
    queryKey: ['image', imageId],
    queryFn: async () => {
      if (!actor || !imageId) return null;
      return actor.getSpecificImage(imageId);
    },
    enabled: !!actor && !actorFetching && !!imageId,
  });
}
