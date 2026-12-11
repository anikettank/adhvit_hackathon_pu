/**
 * Cloudinary image upload service with MIME/size validation and progress callbacks.
 * Supports:
 * 1. Unsigned uploads (VITE_CLOUDINARY_CLOUD_NAME + VITE_CLOUDINARY_UPLOAD_PRESET)
 * 2. Signed uploads via Supabase Edge Function ("cloudinary-sign")
 * 3. Local DataURL preview fallback when unconfigured
 */
import { apiConfig, integrationStatus } from '@/config/apiConfig';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

export interface CloudinaryUploadResult {
  url: string;
  source: 'cloudinary' | 'local-preview';
}

interface SignedParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

function uploadWithXhr(
  endpoint: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && onProgress) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const parsed = JSON.parse(xhr.responseText) as { secure_url?: string };
        if (parsed.secure_url) {
          resolve({ url: parsed.secure_url, source: 'cloudinary' });
          return;
        }
      }
      reject(new Error('Cloudinary upload failed. Check cloud name, preset, or signature.'));
    };

    xhr.onerror = () => reject(new Error('Network error during Cloudinary upload.'));
    xhr.send(formData);
  });
}

async function getSignedParams(): Promise<SignedParams | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const { data, error } = await supabase.functions.invoke<
      SignedParams & { success?: boolean }
    >('cloudinary-sign');
    if (error || !data?.success || !data.signature) return null;
    return data;
  } catch {
    return null;
  }
}

export const cloudinaryService = {
  validateFile(file: File): string | null {
    if (!ALLOWED_MIME.includes(file.type)) {
      return 'Only JPEG, PNG, and WEBP images are supported.';
    }
    if (file.size > MAX_BYTES) {
      return 'Image must be 5 MB or smaller.';
    }
    return null;
  },

  async uploadImage(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<CloudinaryUploadResult> {
    const validationError = this.validateFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    // 1. Unsigned upload when public VITE_CLOUDINARY_* vars are configured
    if (integrationStatus.cloudinary) {
      const endpoint = `https://api.cloudinary.com/v1_1/${apiConfig.cloudinary.cloudName}/image/upload`;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', apiConfig.cloudinary.uploadPreset);
      formData.append('folder', 'foodbridge/listings');
      return uploadWithXhr(endpoint, formData, onProgress);
    }

    // 2. Signed upload via Supabase Edge Function when server secrets are configured
    const signed = await getSignedParams();
    if (signed) {
      const endpoint = `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signed.apiKey);
      formData.append('timestamp', String(signed.timestamp));
      formData.append('signature', signed.signature);
      formData.append('folder', signed.folder);
      return uploadWithXhr(endpoint, formData, onProgress);
    }

    // 3. Local DataURL preview fallback
    onProgress?.(100);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read local image'));
      reader.readAsDataURL(file);
    });
    return { url: dataUrl, source: 'local-preview' };
  },
};
