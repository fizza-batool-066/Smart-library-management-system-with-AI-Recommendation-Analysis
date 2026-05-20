import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysLeft(dueDate) {
  const days = Math.ceil((new Date(dueDate) - Date.now()) / (1000 * 60 * 60 * 24));
  return days;
}

export function getCoverFallback(title) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=8b5cf6&color=fff&size=400`;
}
