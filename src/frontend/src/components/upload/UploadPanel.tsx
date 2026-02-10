import { useRef, useCallback } from 'react';
import { useUploadImage } from '../../hooks/useQueries';
import { useUploadQueue, QueueTask } from '../../hooks/useUploadQueue';
import { useUploadSessionLimit } from '../../hooks/useUploadSessionLimit';
import { isRawFile, getFormatsDescription } from '../../lib/fileTypes';
import { getUserFriendlyError, SESSION_LIMIT_MESSAGES } from '../../lib/userMessages';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, X, FileImage, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface UploadTaskData {
  file: File;
  isRaw: boolean;
}

export default function UploadPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadImage();
  
  const {
    sessionCount,
    remainingCapacity,
    incrementCount,
    decrementCount,
    getClippedFiles,
  } = useUploadSessionLimit();

  const handleUpload = useCallback(
    async (task: QueueTask<UploadTaskData>, onProgress: (percentage: number) => void) => {
      const { file, isRaw } = task.data;
      
      await uploadMutation.mutateAsync({
        id: task.id,
        file,
        isRaw,
        onProgress,
      });
    },
    [uploadMutation]
  );

  const { tasks, addTasks, removeTask, retryTask, activeCount, queuedCount } = useUploadQueue<UploadTaskData>({
    onUpload: handleUpload,
    maxConcurrent: 3,
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const { accepted, rejected } = getClippedFiles(fileArray);

    if (rejected.length > 0) {
      toast.error(SESSION_LIMIT_MESSAGES.filesRejected(rejected.length));
    }

    if (accepted.length === 0) {
      if (remainingCapacity === 0) {
        toast.error(SESSION_LIMIT_MESSAGES.limitReached);
      }
      return;
    }

    const taskData: UploadTaskData[] = accepted.map(file => ({
      file,
      isRaw: isRawFile(file.name),
    }));

    addTasks(taskData);
    incrementCount(accepted.length);

    toast.success(`${accepted.length} ${accepted.length === 1 ? 'file' : 'files'} added to upload queue`);
  };

  const handleRemoveTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status === 'queued') {
      // Only decrement if task hasn't started uploading yet
      decrementCount(1);
    }
    removeTask(taskId);
  };

  const handleRetryTask = (taskId: string) => {
    retryTask(taskId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'queued':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
      case 'uploading':
        return <Upload className="w-4 h-4 text-primary animate-pulse" />;
      case 'success':
        return <span className="text-green-600 dark:text-green-400">✓</span>;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusText = (task: QueueTask<UploadTaskData>) => {
    switch (task.status) {
      case 'queued':
        return 'Waiting in queue...';
      case 'uploading':
        return `Uploading... ${task.progress}%`;
      case 'success':
        return 'Uploaded successfully';
      case 'error':
        return task.error || 'Upload failed';
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Upload Photos</CardTitle>
            <CardDescription>
              Supported formats: {getFormatsDescription()}
            </CardDescription>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">
              Session uploads: {sessionCount} / 500
            </p>
            <p className="text-xs text-muted-foreground">
              {remainingCapacity} remaining
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
            remainingCapacity > 0
              ? 'hover:border-primary/50'
              : 'opacity-50 cursor-not-allowed'
          }`}
          onClick={() => remainingCapacity > 0 && fileInputRef.current?.click()}
        >
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-sm font-medium mb-1">
            {remainingCapacity > 0
              ? 'Click to upload or drag and drop'
              : 'Session limit reached'}
          </p>
          <p className="text-xs text-muted-foreground">
            {remainingCapacity > 0
              ? 'JPEG, PNG, WebP, and RAW formats supported'
              : 'Refresh the page to start a new session'}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.cr2,.cr3,.nef,.arw,.dng,.orf,.rw2,.pef,.raf,.raw,.3fr,.fff,.erf,.mrw,.dcr,.x3f,.iiq"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
            disabled={remainingCapacity === 0}
          />
        </div>

        {/* Queue Status */}
        {(activeCount > 0 || queuedCount > 0) && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
            <Upload className="w-4 h-4 text-primary" />
            <span className="font-medium">
              {activeCount} uploading, {queuedCount} queued
            </span>
          </div>
        )}

        {/* Upload Items */}
        {tasks.length > 0 && (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {tasks.map(task => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card"
              >
                <FileImage className="w-8 h-8 text-muted-foreground flex-shrink-0" />
                
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{task.data.file.name}</p>
                    {task.data.isRaw && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                        RAW
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {getStatusIcon(task.status)}
                    <p className="text-xs text-muted-foreground">{getStatusText(task)}</p>
                  </div>

                  {task.status === 'uploading' && (
                    <Progress value={task.progress} className="h-1" />
                  )}
                </div>

                {task.status === 'error' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRetryTask(task.id)}
                  >
                    Retry
                  </Button>
                )}

                {(task.status === 'queued' || task.status === 'error') && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveTask(task.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Info Alert */}
        <div className="flex gap-3 p-4 rounded-lg bg-muted/50 text-sm">
          <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium">How it works</p>
            <p className="text-muted-foreground text-xs">
              <strong>Upload → Auto-edit → Download.</strong> You can upload up to 500 photos per session. 
              Supported formats (JPEG, PNG, WebP) are automatically enhanced. RAW files are stored securely 
              but cannot be edited in-browser. You can always download your original files.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
