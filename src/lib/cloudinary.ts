export const CLOUDINARY_CLOUD_NAME = 'dpxc652k4';
export const CLOUDINARY_UPLOAD_PRESET = 'portfolio';
export const CLOUDINARY_FOLDER = 'portfolio';
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): void {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('Image file must be 5 MB or smaller.');
  }
}

/**
 * Upload an image File or cropped Blob directly from the browser to Cloudinary
 * using the unsigned upload preset (no API key or secret required).
 * Returns the secure HTTPS URL from Cloudinary.
 */
export async function uploadImageToCloudinary(
  fileOrBlob: File | Blob,
  fileName?: string
): Promise<string> {
  if (fileOrBlob instanceof File) {
    validateImageFile(fileOrBlob);
  } else {
    if (fileOrBlob.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new Error('Image file must be 5 MB or smaller.');
    }
    if (fileOrBlob.type && !fileOrBlob.type.startsWith('image/')) {
      throw new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).');
    }
  }

  const formData = new FormData();
  if (fileOrBlob instanceof File) {
    formData.append('file', fileOrBlob);
  } else {
    formData.append('file', fileOrBlob, fileName || 'avatar-400x400.jpg');
  }
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', CLOUDINARY_FOLDER);

  let response: Response;
  try {
    response = await fetch(CLOUDINARY_UPLOAD_URL, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Network error while uploading image to Cloudinary. Please check your internet connection and try again.'
    );
  }

  let data: { secure_url?: string; error?: { message?: string } } | null = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const rawMsg = data?.error?.message || `Upload failed with status ${response.status}.`;
    const lowerMsg = rawMsg.toLowerCase();
    if (lowerMsg.includes('preset') || lowerMsg.includes('not found')) {
      throw new Error(
        `Cloudinary upload preset "${CLOUDINARY_UPLOAD_PRESET}" was not found or is not unsigned (${rawMsg}).`
      );
    }
    throw new Error(`Cloudinary upload failed: ${rawMsg}`);
  }

  if (!data?.secure_url || typeof data.secure_url !== 'string') {
    throw new Error('Cloudinary did not return a valid secure_url for the uploaded image.');
  }

  return data.secure_url;
}
