import { supabase } from './supabase';

const BUCKET = 'closet-images';

/**
 * Upload a File to Supabase Storage and return the public URL.
 * Files are namespaced per-user under `userId/filename-timestamp.ext`.
 */
export async function uploadClothingImage(file: File, userId: string): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const timestamp = Date.now();
  const safeName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9]/gi, '-')
    .toLowerCase();
  const path = `${userId}/${safeName}-${timestamp}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Delete an image from storage by its public URL.
 * Silently ignores errors — the DB record deletion is the primary operation.
 */
export async function deleteClothingImage(publicUrl: string): Promise<void> {
  try {
    // Extract the path segment after the bucket name
    const marker = `/${BUCKET}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return;
    const path = publicUrl.slice(idx + marker.length);
    await supabase.storage.from(BUCKET).remove([path]);
  } catch {
    // Non-fatal — continue even if storage deletion fails
  }
}
