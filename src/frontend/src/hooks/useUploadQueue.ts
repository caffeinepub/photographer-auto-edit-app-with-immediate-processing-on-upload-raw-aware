import { useState, useCallback, useRef, useEffect } from 'react';

const MAX_CONCURRENT_UPLOADS = 3;

export interface QueueTask<T = any> {
  id: string;
  status: 'queued' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  data: T;
}

interface UseUploadQueueOptions<T> {
  onUpload: (task: QueueTask<T>, onProgress: (percentage: number) => void) => Promise<void>;
  maxConcurrent?: number;
}

interface UseUploadQueueReturn<T> {
  tasks: QueueTask<T>[];
  addTasks: (data: T[]) => void;
  removeTask: (id: string) => void;
  retryTask: (id: string) => void;
  activeCount: number;
  queuedCount: number;
}

export function useUploadQueue<T = any>({
  onUpload,
  maxConcurrent = MAX_CONCURRENT_UPLOADS,
}: UseUploadQueueOptions<T>): UseUploadQueueReturn<T> {
  const [tasks, setTasks] = useState<QueueTask<T>[]>([]);
  const processingRef = useRef(false);
  const activeUploadsRef = useRef(0);

  const addTasks = useCallback((data: T[]) => {
    const newTasks: QueueTask<T>[] = data.map(item => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'queued',
      progress: 0,
      data: item,
    }));
    setTasks(prev => [...prev, ...newTasks]);
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  const retryTask = useCallback((id: string) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, status: 'queued', progress: 0, error: undefined }
          : task
      )
    );
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<QueueTask<T>>) => {
    setTasks(prev =>
      prev.map(task => (task.id === id ? { ...task, ...updates } : task))
    );
  }, []);

  const processQueue = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    while (true) {
      // Find next queued task if we have capacity
      const nextTask = tasks.find(
        t => t.status === 'queued' && activeUploadsRef.current < maxConcurrent
      );

      if (!nextTask) break;

      activeUploadsRef.current++;
      updateTask(nextTask.id, { status: 'uploading' });

      // Process upload asynchronously
      (async () => {
        try {
          await onUpload(nextTask, (percentage) => {
            updateTask(nextTask.id, { progress: percentage });
          });
          updateTask(nextTask.id, { status: 'success', progress: 100 });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Upload failed';
          updateTask(nextTask.id, { status: 'error', error: errorMessage });
        } finally {
          activeUploadsRef.current--;
          // Trigger next processing cycle
          processingRef.current = false;
          processQueue();
        }
      })();
    }

    processingRef.current = false;
  }, [tasks, maxConcurrent, onUpload, updateTask]);

  // Process queue whenever tasks change
  useEffect(() => {
    processQueue();
  }, [tasks, processQueue]);

  const activeCount = tasks.filter(t => t.status === 'uploading').length;
  const queuedCount = tasks.filter(t => t.status === 'queued').length;

  return {
    tasks,
    addTasks,
    removeTask,
    retryTask,
    activeCount,
    queuedCount,
  };
}
