import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Image, Save, Loader2, Upload } from 'lucide-react';
import type { AdminState } from './useAdminState';
import { useHeroBanner } from '../../hooks/useHeroBanner';
import { saveHeroBanner } from '../../lib/db';
import type { HeroBanner } from '../../types';
import DropZone from '../ui/DropZone';

const PAGES: { id: string; label: string }[] = [
  { id: 'home', label: 'Accueil' },
  { id: 'about', label: 'À propos' },
  { id: 'contact', label: 'Contact' },
  { id: 'projects', label: 'Projets' },
];

const POS_X: { value: string; label: string }[] = [
  { value: 'center', label: 'Centre' },
  { value: 'left', label: 'Gauche' },
  { value: 'right', label: 'Droite' },
];

const POS_Y: { value: string; label: string }[] = [
  { value: 'center', label: 'Centre' },
  { value: 'top', label: 'Haut' },
  { value: 'bottom', label: 'Bas' },
];

export default function AdminTabHeroBanners({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const cardCls = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5';
  const inputCls = 'w-full border rounded py-2 px-2.5 outline-none text-xs ' + (isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-gray-100');
  const labelCls = 'block text-[10px] font-mono uppercase mb-1 font-semibold ' + (isLight ? 'text-slate-600' : 'text-gray-400');

  const [pageId, setPageId] = useState<string>('about');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<HeroBanner>>({ pageId: 'about' });

  const { banner, loading, save, refresh } = useHeroBanner(pageId);

  useEffect(() => {
    if (banner) {
      setForm({
        pageId: banner.pageId,
        imageUrl: banner.imageUrl,
        positionX: banner.positionX,
        positionY: banner.positionY,
        overlayOpacity: banner.overlayOpacity,
        isActive: banner.isActive,
      });
    }
  }, [banner, pageId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pageId) return;
    await save(form as HeroBanner);
    setEditing(false);
    refresh();
  };

  const handleToggleActive = () => {
    setForm({ ...form, isActive: !(form.isActive ?? true) });
  };

  const handleClearImage = () => {
    setForm({ ...form, imageUrl: undefined, isActive: false });
  };

  const onImageUpload = (url: string) => {
    setForm({ ...form, imageUrl: url, isActive: true });
  };

  return (
    <div className="space-y-6 animate-in duration-300" id="hero-banners-editor">
      <div className={`${cardCls} p-6 rounded-xl border space-y-4`}>
        <div className="border-b pb-2 flex items-center justify-between">
          <div>
            <h4 className="font-heading text-sm uppercase font-semibold text-[#C9A84C]">Bannières Hero</h4>
            <p className="text-[10px] font-mono text-gray-500">Configurez l'image de fond par page.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {PAGES.map((p) => (
            <button
              key={p.id}
              onClick={() => { setPageId(p.id); setEditing(false); }}
              className={`px-3 py-2 rounded border text-xs font-mono uppercase transition-all flex flex-col items-center gap-1.5 ${pageId === p.id ? 'bg-[#C9A84C] text-[#0D2B45] border-[#C9A84C]' : `${isLight ? 'bg-slate-50 border-gray-200 text-slate-600' : 'bg-[#0d2134] border-white/5 text-gray-300'}`}`}
            >
              <Image className="w-4 h-4" />
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardCls} p-6 rounded-xl border space-y-4`}>
        <div className="border-b pb-2 flex items-center justify-between">
          <h4 className="font-heading text-sm uppercase font-semibold text-[#C9A84C]">{PAGES.find(p => p.id === pageId)?.label}</h4>
          {editing ? (
            <button onClick={() => setEditing(false)} className="p-1.5 rounded hover:bg-white/10 text-gray-400"><X className="w-3.5 h-3.5" /></button>
          ) : null}
        </div>

        {!editing && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`mt-3 h-48 rounded-lg border ${isLight ? 'border-gray-200 bg-slate-100' : 'border-white/10 bg-[#0d2134]'} relative overflow-hidden`}>
              {banner?.isActive && banner?.imageUrl ? (
                <img src={banner.imageUrl} alt="Aperçu" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-gray-400 font-mono">
                  <span>Pas d'image</span>
                </div>
              )}
              <div className="absolute inset-0" style={{ backgroundColor: `rgba(13, 43, 69, ${banner?.overlayOpacity ?? 0.5})` }} />
            </div>
            <div className="space-y-4">
              <p className="text-xs font-mono text-gray-500">{banner?.isActive ? 'Active' : 'Inactive'}</p>
              <p className="text-xs font-mono text-gray-500">{banner?.positionX} {banner?.positionY} · {Math.round((banner?.overlayOpacity ?? 0.5) * 100)}%</p>
            </div>
          </div>
        )}

        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className={labelCls}>Image de fond</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={form.imageUrl || ''}
                  onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                  className={inputCls}
                  placeholder="https://..."
                />
                <DropZone
                  id=""
                  fileUrl={form.imageUrl || ''}
                  isUploading={s.isUploading}
                  uploadProgress={s.slideUploadProgress}
                  isSupabaseFile={false}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel=""
                  onFile={(file) => s.uploadImageToSupabase(file, onImageUpload, 'slides', 'slide_')}
                  onClear={handleClearImage}
                  onDelete={handleClearImage}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Position X</label>
                <select value={form.positionX || 'center'} onChange={e => setForm({ ...form, positionX: e.target.value })} className={inputCls}>
                  {POS_X.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Position Y</label>
                <select value={form.positionY || 'center'} onChange={e => setForm({ ...form, positionY: e.target.value })} className={inputCls}>
                  {POS_Y.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>Opacité overlay</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={form.overlayOpacity ?? 0.5}
                onChange={e => setForm({ ...form, overlayOpacity: parseFloat(e.target.value) })}
                className="w-full accent-[#C9A84C] h-1"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.isActive ?? true}
                onChange={handleToggleActive}
                className="w-3 h-3 accent-[#C9A84C]"
              />
              <label className="text-xs font-mono text-gray-600">Activer sur cette page</label>
            </div>
            <input type="hidden" value={pageId} onChange={e => setForm({ ...form, pageId: e.target.value })} />
            <div className="flex gap-3 pt-4 border-t">
              <button type="submit" className="flex-1 px-4 py-2 bg-[#C9A84C] text-[#0D2B45] rounded-lg text-xs font-bold uppercase">
                <Save className="w-3 h-3 mr-1" /> Enregistrer
              </button>
              <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 rounded-lg text-xs font-bold uppercase ${isLight ? 'bg-slate-100 text-slate-600' : 'bg-[#0d2134] text-white border border-white/10'}">
                Annuler
              </button>
            </div>
          </form>
        )}

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="px-4 py-2 bg-[#1ABB9C] text-[#0D2B45] rounded-lg text-xs font-bold uppercase"
          >
            <Edit className="w-3 h-3 mr-1" /> Modifier
          </button>
        )}
      </div>
    </div>
  );
}
