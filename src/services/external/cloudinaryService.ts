/**
 * Cloudinary image upload service with MIME/size validation and progress callbacks.
 * Uses public cloud name + upload preset; falls back to local DataURL preview when unconfigured.
 */
import { apiConfig, integrationStatus } from '@/config/apiConfig';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

export interface CloudinaryUploadResult {
  url: string;
  source: 'cloudinary' | 'local-preview';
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

    if (!integrationStatus.cloudinary) {
      onProgress?.(100);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read local image'));
        reader.readAsDataURL(file);
      });
      return { url: dataUrl, source: 'local-preview' };
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${apiConfig.cloudinary.cloudName}/image/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', apiConfig.cloudinary.uploadPreset);
    formData.append('folder', 'foodbridge/listings');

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
        reject(new Error('Cloudinary upload failed. Check cloud name and upload preset.'));
      };

      xhr.onerror = () => reject(new Error('Network error during Cloudinary upload.'));
      xhr.send(formData);
    });
  },
};
