import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { validateImageFile, fileToBase64 } from '@/lib/validation';
import { cn } from '@/lib/utils';

export default function ImageUpload({
  label = 'Image',
  value,
  onChange,
  error,
  required = false,
  previewClassName = 'h-32 w-full',
  round = false,
}) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState('');

  const handleFile = async (file) => {
    const err = validateImageFile(file, { required });
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    const base64 = await fileToBase64(file);
    onChange(base64);
  };

  const displayError = error || localError;

  return (
    <div className="space-y-2">
      <Label>{label}{required && <span className="text-red-400 ml-1">*</span>}</Label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {value && (
          <div className={cn('relative shrink-0 overflow-hidden border border-border bg-muted/30', round ? 'h-24 w-24 rounded-full' : 'rounded-xl', !round && previewClassName)}>
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute top-1 right-1 p-1 rounded-full bg-black/60 hover:bg-black/80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div className="flex-1 w-full">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => inputRef.current?.click()}>
            <Upload className="h-4 w-4" />
            {value ? 'Change image' : 'Upload image'}
          </Button>
          <p className="text-xs text-muted-foreground mt-2">JPEG, PNG, WebP or GIF · Max 2MB</p>
        </div>
      </div>
      {displayError && <p className="text-xs text-red-400">{displayError}</p>}
    </div>
  );
}
