import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, FileText, Save, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { AdminState } from './useAdminState';

export default function AdminTabPagesLibres({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;
  const [rows, setRows] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});

  const fetch = async () => {
    const { data, error } = await supabase.from('pages_libres').select('*').order('sort_order');
    if (!error && data) setRows(data);
  };

  useEffect(() => { fetch(); }, []);

  const openEdit = (r: any) => { setEditingId(r.id); setForm({ ...r }); };
  const closeEdit = () => { setEditingId(null); setForm({}); };

  const save = async () => {
    await supabase.from('pages_libres').update({
      title_fr: form.title_fr, title_en: form.title_en,
      slug_fr: form.slug_fr, slug_en: form.slug_en,
      contenu_html_fr: form.contenu_html_fr, contenu_html_en: form.contenu_html_en,
      meta_title_fr: form.meta_title_fr, meta_description_fr: form.meta_description_fr,
      actif: form.actif, sort_order: Number(form.sort_order) || 0,
    }).eq('id', editingId);
    await fetch(); closeEdit();
  };

  const deleteRow = async (id: string) => {
    if (confirm('Supprimer cette page libre ?')) {
      await supabase.from('pages_libres').delete().eq('id', id);
      await fetch();
    }
  };

  return (
    <div className="space-y-6 animate-in duration-300" id="pages-libres-editor">
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Pages Libres</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{rows.length} pages · Legal, Confidentialité, About, Contact</p>
          </div>
          <button onClick={fetch} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold ${t === 'light' ? 'bg-slate-100 text-slate-700' : 'bg-[#0D2B45] text-gray-300'}`}><RefreshCw className="w-3 h-3" /> Rafraîchir</button>
        </div>
        <div className="grid gap-3">
          {rows.map((r) => (
            <div key={r.id} className={`p-3 rounded-lg border flex items-start gap-3 ${t === 'light' ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134] border-white/5'}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h5 className={`font-heading text-xs font-semibold ${t === 'light' ? 'text-[#0D2B45]' : 'text-white'}`}>{r.page_type}</h5>
                  <span className={`text-[9px] font-mono px-1.5 rounded ${r.actif ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{r.actif ? 'Actif' : 'Inactif'}</span>
                </div>
                <p className="text-[10px] font-sans text-gray-400 truncate">{r.title_fr || r.title_en || '-'}</p>
                <p className="text-[9px] font-mono text-gray-500">slug: {r.slug_fr || r.slug_en || '-'}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(r)} className="p-1.5 rounded hover:bg-white/10 text-[#C9A84C]" title="Éditer"><Edit className="w-3.5 h-3.5" /></button>
                <button onClick={() => deleteRow(r.id)} className="p-1.5 rounded hover:bg-white/10 text-red-400" title="Supprimer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editingId && (
        <div className={`p-6 rounded-xl border space-y-3 ${cardCls}`}>
          <div className="flex items-center justify-between">
            <h4 className="font-heading text-sm">Édition : {form.page_type}</h4>
            <button onClick={closeEdit} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Titre FR" value={form.title_fr || ''} onChange={e => setForm({ ...form, title_fr: e.target.value })} />
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Titre EN" value={form.title_en || ''} onChange={e => setForm({ ...form, title_en: e.target.value })} />
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Slug FR" value={form.slug_fr || ''} onChange={e => setForm({ ...form, slug_fr: e.target.value })} />
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Slug EN" value={form.slug_en || ''} onChange={e => setForm({ ...form, slug_en: e.target.value })} />
          </div>
          <textarea rows={4} className={`w-full border rounded py-2 px-2.5 outline-none text-xs font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Contenu HTML FR" value={form.contenu_html_fr || ''} onChange={e => setForm({ ...form, contenu_html_fr: e.target.value })} />
          <textarea rows={2} className={`w-full border rounded py-2 px-2.5 outline-none text-xs font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Contenu HTML EN" value={form.contenu_html_en || ''} onChange={e => setForm({ ...form, contenu_html_en: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Meta title FR" value={form.meta_title_fr || ''} onChange={e => setForm({ ...form, meta_title_fr: e.target.value })} />
            <input className={`w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Meta description FR" value={form.meta_description_fr || ''} onChange={e => setForm({ ...form, meta_description_fr: e.target.value })} />
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs font-mono">Actif :</label>
            <select className={`text-xs rounded px-2 py-1 ${t === 'light' ? 'bg-white border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} value={form.actif ? '1' : '0'} onChange={e => setForm({ ...form, actif: e.target.value === '1' })}>
              <option value="1">Oui</option><option value="0">Non</option>
            </select>
            <input type="number" className={`w-24 border rounded py-1 px-2 text-xs ${t === 'light' ? 'bg-white border-gray-300' : 'bg-[#0D2B45] border-white/10 text-gray-100'}`} placeholder="Ordre" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} />
          </div>
          <button onClick={save} className="px-4 py-2 bg-[#C9A84C] text-[#0D2B45] rounded-lg text-xs font-bold uppercase">Enregistrer</button>
        </div>
      )}
    </div>
  );
}
