import { ApiResponse, fail, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export const storageService = {
  async uploadImage(
    bucket: 'profile-images' | 'food-images',
    userId: string,
    file: File
  ): Promise<ApiResponse<{ path: string; publicUrl: string }>> {
    if (!IMAGE_TYPES.includes(file.type)) {
      return fail('Only JPEG, PNG, or WEBP images are allowed');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return fail('Image size must be 5 MB or smaller');
    }
    if (!isSupabaseConfigured || !supabase) {
      return fail('Supabase Storage is not configured');
    }

    const filePath = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage.from(bucket).upload(filePath, file);
    if (error) return fail(error.message);

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return ok({ path: filePath, publicUrl: data.publicUrl }, 'Image uploaded');
  },

  async uploadPrivateDocument(
    bucket: 'organisation-documents' | 'verification-documents',
    userId: string,
    file: File
  ): Promise<ApiResponse<{ path: string }>> {
    if (!DOC_TYPES.includes(file.type)) {
      return fail('Only PDF, JPEG, or PNG documents are allowed');
    }
    if (file.size > MAX_DOC_BYTES) {
      return fail('Document size must be 10 MB or smaller');
    }
    if (!isSupabaseConfigured || !supabase) {
      return fail('Supabase Storage is not configured');
    }

    const filePath = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage.from(bucket).upload(filePath, file);
    return error ? fail(error.message) : ok({ path: filePath }, 'Private document uploaded');
  },

  async getSignedDocumentUrl(
    bucket: 'organisation-documents' | 'verification-documents',
    path: string,
    expiresInSeconds = 300
  ): Promise<ApiResponse<string>> {
    if (!isSupabaseConfigured || !supabase) return fail('Supabase Storage is not configured');
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresInSeconds);
    return error || !data ? fail(error?.message || 'Unable to sign URL') : ok(data.signedUrl);
  },
};
