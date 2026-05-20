const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const validateBase64Image = (value, { required = false, fieldName = 'Image' } = {}) => {
  if (!value || value.trim() === '') {
    return required ? `${fieldName} is required` : null;
  }
  if (!value.startsWith('data:image/')) {
    return `${fieldName} must be a valid image file (JPEG, PNG, WebP, or GIF)`;
  }
  const match = value.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
  if (!match) return `Invalid ${fieldName.toLowerCase()} format`;
  const mime = match[1].toLowerCase();
  if (!ALLOWED.includes(mime)) {
    return `${fieldName} must be JPEG, PNG, WebP, or GIF`;
  }
  const size = Buffer.from(match[2], 'base64').length;
  if (size > MAX_BYTES) {
    return `${fieldName} must be under 2MB`;
  }
  return null;
};
