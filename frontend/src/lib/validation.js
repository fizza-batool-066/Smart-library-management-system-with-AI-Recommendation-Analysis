const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateEmail(email) {
  if (!email?.trim()) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email';
  return null;
}

export function validatePassword(password, min = 6) {
  if (!password) return 'Password is required';
  if (password.length < min) return `Password must be at least ${min} characters`;
  return null;
}

export function validateName(name) {
  if (!name?.trim()) return 'Name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  if (name.trim().length > 80) return 'Name is too long';
  return null;
}

export function validateBookForm(form, { requireCover = true } = {}) {
  const errors = {};
  if (!form.title?.trim()) errors.title = 'Title is required';
  if (!form.author?.trim()) errors.author = 'Author is required';
  if (!form.genre?.trim()) errors.genre = 'Genre is required';
  if (requireCover && !form.coverImage) errors.coverImage = 'Book cover image is required';
  if (form.totalCopies < 1) errors.totalCopies = 'At least 1 copy required';
  if (form.rating < 0 || form.rating > 5) errors.rating = 'Rating must be 0–5';
  return errors;
}

export function validateImageFile(file, { required = false } = {}) {
  if (!file) return required ? 'Image is required' : null;
  if (!IMAGE_TYPES.includes(file.type)) return 'Use JPEG, PNG, WebP, or GIF';
  if (file.size > MAX_IMAGE_BYTES) return 'Image must be under 2MB';
  return null;
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
