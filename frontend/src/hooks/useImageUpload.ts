import { useState, useCallback } from 'react';
import { uploadClothingImage } from '../services/storage';
import { useAuth } from '../context/AuthContext';

interface UploadState {
  uploading: boolean;
  progress: number;  // 0-100 (simulated — Supabase SDK doesn't expose byte progress)
  error: string | null;
}

export function useImageUpload() {
  const { user } = useAuth();
  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });

  const upload = useCallback(
    async (file: File): Promise<string | null> => {
      if (!user) {
        setState((s) => ({ ...s, error: 'Not authenticated' }));
        return null;
      }

      // Validate type and size (max 5 MB)
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setState((s) => ({ ...s, error: 'Please upload a JPG, PNG, WebP, or GIF image' }));
        return null;
      }
      if (file.size > 5 * 1024 * 1024) {
        setState((s) => ({ ...s, error: 'Image must be smaller than 5 MB' }));
        return null;
      }

      setState({ uploading: true, progress: 10, error: null });

      try {
        // Simulate progress during upload
        const progressInterval = setInterval(() => {
          setState((s) => ({
            ...s,
            progress: Math.min(s.progress + 15, 85),
          }));
        }, 200);

        const url = await uploadClothingImage(file, user.id);

        clearInterval(progressInterval);
        setState({ uploading: false, progress: 100, error: null });
        return url;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setState({ uploading: false, progress: 0, error: message });
        return null;
      }
    },
    [user],
  );

  const reset = useCallback(() => {
    setState({ uploading: false, progress: 0, error: null });
  }, []);

  return { ...state, upload, reset };
}
