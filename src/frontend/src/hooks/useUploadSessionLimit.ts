import { useState, useCallback } from 'react';

const SESSION_UPLOAD_LIMIT = 500;

interface UseUploadSessionLimitReturn {
  sessionCount: number;
  remainingCapacity: number;
  canUpload: (count: number) => boolean;
  incrementCount: (count: number) => void;
  decrementCount: (count: number) => void;
  getClippedFiles: <T>(files: T[]) => { accepted: T[]; rejected: T[] };
}

export function useUploadSessionLimit(): UseUploadSessionLimitReturn {
  const [sessionCount, setSessionCount] = useState(0);

  const remainingCapacity = SESSION_UPLOAD_LIMIT - sessionCount;

  const canUpload = useCallback(
    (count: number) => {
      return sessionCount + count <= SESSION_UPLOAD_LIMIT;
    },
    [sessionCount]
  );

  const incrementCount = useCallback((count: number) => {
    setSessionCount(prev => Math.min(prev + count, SESSION_UPLOAD_LIMIT));
  }, []);

  const decrementCount = useCallback((count: number) => {
    setSessionCount(prev => Math.max(prev - count, 0));
  }, []);

  const getClippedFiles = useCallback(
    <T,>(files: T[]): { accepted: T[]; rejected: T[] } => {
      const accepted = files.slice(0, remainingCapacity);
      const rejected = files.slice(remainingCapacity);
      return { accepted, rejected };
    },
    [remainingCapacity]
  );

  return {
    sessionCount,
    remainingCapacity,
    canUpload,
    incrementCount,
    decrementCount,
    getClippedFiles,
  };
}
