export const STATUS_MESSAGES = {
  queued: 'Queued for processing',
  processing: 'Processing image...',
  completed: 'Processing complete',
  failed: 'Processing failed',
  unsupported: 'Format not supported for editing',
} as const;

export const RAW_MESSAGES = {
  noPreview: 'RAW preview unavailable',
  noEdit: 'In-browser RAW editing is not currently supported. Your original file is safely stored and available for download.',
  stored: 'RAW file stored successfully',
  limitation: 'RAW files cannot be edited in the browser, but your original is preserved.',
} as const;

export const ERROR_MESSAGES = {
  uploadFailed: 'Upload failed. Please try again.',
  deleteFailed: 'Failed to delete image. Please try again.',
  loadFailed: 'Failed to load images. Please refresh the page.',
  processingFailed: 'Image processing failed. The original file is still available.',
  unauthorized: 'You are not authorized to perform this action.',
  networkError: 'Network error. Please check your connection and try again.',
} as const;

export const SUCCESS_MESSAGES = {
  uploaded: 'Image uploaded successfully',
  deleted: 'Image deleted successfully',
  processing: 'Processing started',
} as const;

export const SESSION_LIMIT_MESSAGES = {
  limitReached: 'Session upload limit reached (500 photos). Refresh the page to start a new session.',
  filesRejected: (count: number) =>
    `${count} ${count === 1 ? 'file' : 'files'} rejected. You can upload up to 500 photos per session.`,
  remainingCapacity: (remaining: number) =>
    `${remaining} ${remaining === 1 ? 'upload' : 'uploads'} remaining in this session`,
} as const;

export function getStatusMessage(
  processingComplete: boolean,
  processingError: string | undefined,
  isRaw: boolean
): string {
  if (processingError) {
    return ERROR_MESSAGES.processingFailed;
  }
  if (processingComplete) {
    return isRaw ? RAW_MESSAGES.stored : STATUS_MESSAGES.completed;
  }
  return STATUS_MESSAGES.processing;
}

export function getUserFriendlyError(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes('unauthorized') || message.includes('permission')) {
      return ERROR_MESSAGES.unauthorized;
    }
    if (message.includes('network') || message.includes('fetch')) {
      return ERROR_MESSAGES.networkError;
    }
  }
  return ERROR_MESSAGES.uploadFailed;
}
