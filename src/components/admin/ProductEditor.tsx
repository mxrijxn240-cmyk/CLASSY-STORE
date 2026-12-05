import { useState, type FormEvent } from 'react';
import { Check, Upload, X } from 'lucide-react';
import { Field } from '@/components/FormField';
import type { Category, Product } from '@/lib/store';
import { productPhotoTypes, uploadPublicImage, validateImageFile } from '@/lib/imageUpload';

const categories: { value: Category; label: string }[] = [
  { value: 'Diecast Car', label: 'Detailed Metal Cars' },
  { value: 'Car Frame', label: 'Car Wall Frames' },
  { value: 'Frame', label: 'Car Art & Panels' },
];

export function emptyProduct(): Product {
  return {
    id: `new-${Date.now()}`,
    name: '',
    price: 0,
    category: 'Diecast Car',
    description: '',
    brand: 'CLASSY',
    scale: '1:18',
    image_url: '',
    gallery_urls: [],
    stock_quantity: 0,
    is_available: true,
    is_featured: false,
    is_new: false,
  };
}

export function ProductEditor({ product, isNew, onSave, onClose }: { product: Product; isNew: boolean; onSave: (product: Product) => Promise<boolean>; onClose: () => void }) {
  const [draft, setDraft] = useState<Product>(product);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const update = <K extends keyof Product>(key: K, value: Product[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const photos = Array.from(new Set([draft.image_url, ...draft.gallery_urls].filter(Boolean)));

  const uploadPhotos = async (files: FileList) => {
    setUploading(true);
    setError('');
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const problem = validateImageFile(file, productPhotoTypes);
      if (problem) {
        setError(problem);
        continue;
      }
      try {
        uploaded.push(await uploadPublicImage('product-images', file));
      } catch {
        setError('Some photos could not be uploaded. Please try again.');
      }
    }
    if (uploaded.length) {
      setDraft((current) => ({
        ...current,
        gallery_urls: [...current.gallery_urls, ...uploaded],
        image_url: current.image_url || uploaded[0],
      }));
    }
    setUploading(false);
  };

  const removePhoto = (url: string) => {
    setDraft((current) => {
      const gallery = current.gallery_urls.filter((item) => item !== url);
      return {
        ...current,
        gallery_urls: gallery,
        image_url: current.image_url === url ? (gallery[0] ?? '') : current.image_url,
      };
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(draft.price) || draft.price < 0) {
      setError('Please enter a valid price.');
      return;
    }
    if (!Number.isInteger(draft.stock_quantity) || draft.stock_quantity < 0) {
      setError('Stock must be a whole number, zero or more.');
      return;
    }
    setSaving(true);
    setError('');
    const saved = await onSave({ ...draft, name: draft.name.trim(), price: Number(draft.price), stock_quantity: Number(draft.stock_quantity), image_url: photos[0] ?? '', gallery_urls: photos });
    setSaving(false);
    if (!saved) setError('Could not save. Please try again.');
  };

  return (
    <div className="modal">
      <form className="edit-form" onSubmit={submit}>
        <button type="button" className="close-modal" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <p className="kicker">Product details</p>
        <h2>{isNew ? 'Add product' : 'Edit product'}</h2>
        {error && <p className="form-error">{error}</p>}
        <div className="form-fields">
          <div className="field wide">
            <span>Product photos</span>
            {photos.length > 0 ? (
              <div className="admin-photo-grid">
                {photos.map((url, index) => (
                  <div className="admin-photo-item" key={url}>
                    <img src={url} alt="" />
                    {index === 0 && <span className="admin-photo-cover">Cover</span>}
                    <button type="button" className="admin-photo-remove" onClick={() => removePhoto(url)} aria-label="Remove photo">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <span>No photos yet</span>
            )}
            <label className="button">
              <Upload size={14} /> {uploading ? 'Uploading…' : 'Add photos'}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={uploading} onChange={(event) => { const files = event.target.files; if (files?.length) void uploadPhotos(files); event.target.value = ''; }} />
            </label>
            <span className="field-hint">The first photo is the cover shown in the shop. You can add several and remove any of them.</span>
          </div>
          <Field label="Product name" value={draft.name} onChange={(value) => update('name', value)} wide required />
          <Field label="Price (₹)" type="number" value={String(draft.price)} onChange={(value) => update('price', Number(value))} required />
          <label className="field">
            <span>Category *</span>
            <select value={draft.category} onChange={(event) => update('category', event.target.value as Category)}>
              {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
            </select>
          </label>
          <Field label="Stock quantity" type="number" value={String(draft.stock_quantity)} onChange={(value) => update('stock_quantity', Number(value))} required />
          <Field label="Scale" value={draft.scale} onChange={(value) => update('scale', value)} />
          <Field label="Brand" value={draft.brand} onChange={(value) => update('brand', value)} />
          <Field label="Description" value={draft.description} onChange={(value) => update('description', value)} wide />
          <label className="field"><span>Visible on the shop</span><input type="checkbox" checked={draft.is_available} onChange={(event) => update('is_available', event.target.checked)} /></label>
          <label className="field"><span>Featured on home page</span><input type="checkbox" checked={draft.is_featured} onChange={(event) => update('is_featured', event.target.checked)} /></label>
          <label className="field"><span>Show as New</span><input type="checkbox" checked={draft.is_new} onChange={(event) => update('is_new', event.target.checked)} /></label>
        </div>
        <button className="button button-gold full" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save product'} <Check size={14} /></button>
      </form>
    </div>
  );
}
