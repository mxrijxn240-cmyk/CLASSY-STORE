import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Trash2, Upload, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { money, type Product } from '@/lib/store';
import { productPhotoTypes, uploadPublicImage } from '@/lib/imageUpload';
import { publishSiteSettings, type SiteSettings } from '@/lib/siteSettings';

export function HomePageEditor({ settings, products, onSaved }: { settings: SiteSettings; products: Product[]; onSaved: (settings: SiteSettings) => void }) {
  const [featuredIds, setFeaturedIds] = useState<string[]>(settings.home.featuredProductIds ?? []);
  const [frameSlides, setFrameSlides] = useState<string[]>(settings.home.frameSlides ?? []);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setFeaturedIds(settings.home.featuredProductIds ?? []);
    setFrameSlides(settings.home.frameSlides ?? []);
  }, [settings]);

  const move = (list: string[], index: number, direction: -1 | 1): string[] => {
    const next = [...list];
    const target = index + direction;
    if (target < 0 || target >= next.length) return next;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  };

  const toggleFeatured = (id: string) => {
    setFeaturedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const uploadSlides = async (files: FileList) => {
    setUploading(true);
    setError('');
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      try {
        uploaded.push(await uploadPublicImage('site-assets', file, productPhotoTypes));
      } catch {
        setError('Some pictures could not be uploaded. Please try again.');
      }
    }
    if (uploaded.length) setFrameSlides((current) => [...current, ...uploaded]);
    setUploading(false);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const next = { ...settings, home: { ...settings.home, featuredProductIds: featuredIds, frameSlides } };
    try {
      await publishSiteSettings(next);
      onSaved(next);
      setMessage('Home page updated. The website now shows these changes.');
    } catch {
      setError('Could not save the home page. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-list home-page-editor" onSubmit={submit}>
      <div className="settings-preview-intro">
        <p className="kicker">Live storefront</p>
        <h2>Home Page</h2>
        <p>Choose the featured cars and the wall-frame slideshow. Saving updates the website right away.</p>
      </div>
      {error && <p className="form-error">{error}</p>}
      {message && <p className="checkout-intro"><Check size={14} /> {message}</p>}

      <div className="settings-block">
        <p className="kicker">Featured Cars</p>
        <p className="settings-help">Ticked cars appear in the Featured Collection slideshow, in this order. Use the arrows to reorder.</p>
        <div className="featured-picker">
          {products.length ? products.map((product) => {
            const index = featuredIds.indexOf(product.id);
            return (
              <div className="featured-row" key={product.id}>
                <label className="featured-check">
                  <input type="checkbox" checked={index >= 0} onChange={() => toggleFeatured(product.id)} />
                  <img src={product.image_url} alt="" />
                  <div>
                    <strong>{product.name}</strong>
                    <span>{money(product.price)}</span>
                  </div>
                </label>
                {index >= 0 && featuredIds.length > 1 && (
                  <div className="featured-order">
                    <button type="button" onClick={() => setFeaturedIds((current) => move(current, index, -1))} aria-label="Move up" disabled={index === 0}><ArrowUp size={14} /></button>
                    <button type="button" onClick={() => setFeaturedIds((current) => move(current, index, 1))} aria-label="Move down" disabled={index === featuredIds.length - 1}><ArrowDown size={14} /></button>
                    <span>{index + 1}</span>
                  </div>
                )}
              </div>
            );
          }) : <p className="settings-help">No products yet. Add products first.</p>}
        </div>
      </div>

      <div className="settings-block">
        <p className="kicker">Custom Frames Slideshow</p>
        <p className="settings-help">These pictures rotate in the Custom Wall Frames section. The first one shows first.</p>
        {frameSlides.length ? (
          <div className="frame-slide-list">
            {frameSlides.map((url, index) => (
              <div className="frame-slide-row" key={`${url}-${index}`}>
                <img src={url} alt="" />
                <span>{index === 0 ? 'First slide' : `Slide ${index + 1}`}</span>
                <div className="featured-order">
                  <button type="button" onClick={() => setFrameSlides((current) => move(current, index, -1))} aria-label="Move up" disabled={index === 0}><ArrowUp size={14} /></button>
                  <button type="button" onClick={() => setFrameSlides((current) => move(current, index, 1))} aria-label="Move down" disabled={index === frameSlides.length - 1}><ArrowDown size={14} /></button>
                  <button type="button" className="frame-slide-remove" onClick={() => setFrameSlides((current) => current.filter((_, i) => i !== index))} aria-label="Delete slide"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="settings-help">No pictures yet.</p>
        )}
        <label className="button">
          <Upload size={14} /> {uploading ? 'Uploading…' : 'Add pictures'}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={uploading} onChange={(event) => { const files = event.target.files; if (files?.length) void uploadSlides(files); event.target.value = ''; }} />
        </label>
      </div>

      <button className="button button-gold full" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save home page'} <Check size={14} /></button>
    </form>
  );
}
