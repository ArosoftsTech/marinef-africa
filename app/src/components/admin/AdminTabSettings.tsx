import { Save, Globe, Mail, Phone, MapPin, Megaphone, Search, ShieldCheck } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';

export default function AdminTabSettings({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;
  const sectionTitleCls = `flex items-center gap-2 font-heading text-xs uppercase font-semibold pb-2 border-b ${t === 'light' ? 'text-indigo-900 border-gray-150' : 'text-[#C9A84C] border-white/5'}`;

  if (!s.settings) {
    return (
      <div className={`p-6 rounded-xl border text-center py-16 font-mono text-xs ${cardCls} ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
        <p className="text-lg mb-2">⚙️</p>
        <p>Chargement des paramètres du site…</p>
      </div>
    );
  }

  const st = s.settings;

  return (
    <form onSubmit={s.handleSaveSettings} className="space-y-6 animate-in duration-300" id="settings-editor">
      {/* ─── Identité ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><Globe className="w-4 h-4" /> Identité de la fondation</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans">
          <div>
            <label className={labelCls}>Nom (FR)</label>
            <input type="text" value={st.nom_fr} onChange={e => s.setSettings({ ...st, nom_fr: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Name (EN)</label>
            <input type="text" value={st.nom_en} onChange={e => s.setSettings({ ...st, nom_en: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Slogan (FR)</label>
            <input type="text" value={st.slogan_fr} onChange={e => s.setSettings({ ...st, slogan_fr: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Slogan (EN)</label>
            <input type="text" value={st.slogan_en} onChange={e => s.setSettings({ ...st, slogan_en: e.target.value })} className={inputCls} />
          </div>
        </div>
        <div className="text-xs font-sans">
          <label className={labelCls}>Logo</label>
          <DropZone
            id="settings-logo-upload"
            fileUrl={st.logo_url || ''}
            isUploading={s.isUploading}
            uploadProgress={s.uploadProgress}
            isSupabaseFile={isSupabaseImage(st.logo_url || '')}
            themeMode={t}
            variant="full"
            emptyLabel="Glissez le logo de la fondation"
            acceptedFormats="PNG, SVG, WebP"
            onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSettings({ ...st, logo_url: url }), 'settings', 'logo_')}
            onDelete={() => { s.deleteSupabaseImage(st.logo_url || ''); s.setSettings({ ...st, logo_url: '' }); }}
          />
        </div>
      </div>

      {/* ─── Coordonnées ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><Phone className="w-4 h-4" /> Coordonnées</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans">
          <div>
            <label className={labelCls}>Téléphone (FR)</label>
            <input type="text" value={st.telephone_fr} onChange={e => s.setSettings({ ...st, telephone_fr: e.target.value })} className={inputCls} placeholder="+225 22 23 24 25" />
          </div>
          <div>
            <label className={labelCls}>Phone (EN)</label>
            <input type="text" value={st.telephone_en} onChange={e => s.setSettings({ ...st, telephone_en: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email (FR)</label>
            <input type="email" value={st.email_fr} onChange={e => s.setSettings({ ...st, email_fr: e.target.value })} className={inputCls} placeholder="contact@marinefoundation.org" />
          </div>
          <div>
            <label className={labelCls}>Email (EN)</label>
            <input type="email" value={st.email_en} onChange={e => s.setSettings({ ...st, email_en: e.target.value })} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}><MapPin className="w-3 h-3 inline mr-1 -mt-0.5" />Adresse (FR)</label>
            <input type="text" value={st.adresse_fr || ''} onChange={e => s.setSettings({ ...st, adresse_fr: e.target.value })} className={inputCls} placeholder="Ex: Cocody, Abidjan, Côte d'Ivoire" />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}><Mail className="w-3 h-3 inline mr-1 -mt-0.5" />Address (EN)</label>
            <input type="text" value={st.adresse_en || ''} onChange={e => s.setSettings({ ...st, adresse_en: e.target.value })} className={inputCls} />
          </div>
        </div>
      </div>

      {/* ─── SEO par défaut ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><Search className="w-4 h-4" /> Référencement (SEO par défaut)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans">
          <div>
            <label className={labelCls}>Titre SEO (FR)</label>
            <input type="text" value={st.seo_title_fr} onChange={e => s.setSettings({ ...st, seo_title_fr: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>SEO Title (EN)</label>
            <input type="text" value={st.seo_title_en} onChange={e => s.setSettings({ ...st, seo_title_en: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Meta description (FR)</label>
            <textarea rows={3} value={st.seo_description_fr} onChange={e => s.setSettings({ ...st, seo_description_fr: e.target.value })} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className={labelCls}>Meta description (EN)</label>
            <textarea rows={3} value={st.seo_description_en} onChange={e => s.setSettings({ ...st, seo_description_en: e.target.value })} className={`${inputCls} resize-none`} />
          </div>
        </div>
      </div>

      {/* ─── Bandeau d'annonce & maintenance ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><Megaphone className="w-4 h-4" /> Bandeau d'annonce & maintenance</div>
        <div className="space-y-3 text-xs font-sans">
          <div>
            <label className={labelCls}>Texte du bandeau d'annonce</label>
            <input type="text" value={st.bandeau_annonce} onChange={e => s.setSettings({ ...st, bandeau_annonce: e.target.value })} className={inputCls} placeholder="Ex: Sommet de Paris — nos délégations seront présentes" />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={st.bandeau_actif} onChange={e => s.setSettings({ ...st, bandeau_actif: e.target.checked })}
                className="w-4 h-4 accent-[#C9A84C] cursor-pointer" />
              <span className={t === 'light' ? 'text-slate-700' : 'text-gray-300'}>Bandeau actif</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={st.mode_maintenance} onChange={e => s.setSettings({ ...st, mode_maintenance: e.target.checked })}
                className="w-4 h-4 accent-red-500 cursor-pointer" />
              <span className={`flex items-center gap-1 ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>
                <ShieldCheck className="w-3.5 h-3.5 text-red-400" /> Mode maintenance (site fermé au public)
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* ─── Save ─── */}
      <div className="flex justify-end">
        <button type="submit" className="px-8 py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg flex items-center gap-2">
          <Save className="w-4 h-4" /> Enregistrer les paramètres
        </button>
      </div>
    </form>
  );
}
