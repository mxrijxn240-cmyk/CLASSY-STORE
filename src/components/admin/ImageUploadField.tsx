import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import { validateImageFile, uploadPublicImage, siteAssetTypes } from '@/lib/imageUpload';

export function ImageUploadField({ label, value, onChange, required = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const problem = validateImageFile(file, siteAssetTypes);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setUploading(true);
    try {
      const publicUrl = await uploadPublicImage('site-assets', file, siteAssetTypes);
      onChange(publicUrl);
    } catch {
      setError('The image could not be uploaded. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return <div className="image-upload-field">
    <span>{label}{required ? ' *' : ''}</span>
    <div className="image-upload-control">
      <div className="image-upload-preview">{value ? <img src={value} alt={`${label} preview`} /> : <ImagePlus size={18} />}</div>
      <div className="image-upload-actions"><button type="button" className="image-upload-button" onClick={() => inputRef.current?.click()} disabled={uploading}>{uploading ? 'Uploading…' : 'Change image'}</button><small>JPG, PNG, or WebP · max 5 MB</small></div>
    </div>
    {error && <p className="image-upload-error">{error}</p>}
    <input ref={inputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void chooseFile(event)} />
  </div>;
}
