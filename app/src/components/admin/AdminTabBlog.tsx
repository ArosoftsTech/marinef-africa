import { useMemo } from 'react';
import { Edit, Trash2, Plus, TrendingUp, FileText, BookOpen, MessageSquare, ThumbsUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import { SafeChartContainer } from '../../components/SafeChartContainer';
import type { AdminState } from './useAdminState';
import ReportBlockEditor from './ReportBlockEditor';

const COLORS = ['#1ABB9C', '#C9A84C', '#1A4A6B', '#E8D5A3', '#8B5CF6', '#F59E0B'];
const PIECHART_COLORS = ['#C9A84C', '#1ABB9C'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0D2B45] border border-[#C9A84C]/40 p-3 rounded-lg shadow-xl font-mono text-[10px] space-y-1">
        <p className="font-bold text-[#C9A84C] border-b border-white/10 pb-1 mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="flex justify-between gap-4">
            <span className="text-gray-300">{entry.name}:</span>
            <span className="text-white font-bold">{typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminTabBlog({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';

  const totalLikes = s.cmsPosts.reduce((sum, p) => sum + ((p as any).likes || 0), 0);
  const totalComments = s.cmsPosts.reduce((sum, p) => sum + (p.comments?.length || 0), 0);
  const publishedCount = s.cmsPosts.filter(p => (p as any).status !== 'Brouillon').length;
  const draftCount = s.cmsPosts.filter(p => (p as any).status === 'Brouillon').length;

  // ── Derived chart data ───────────────────────────────────
  const { categoryData, statusData } = useMemo(() => {
    const catMap = new Map<string, number>();
    s.cmsPosts.forEach(p => {
      catMap.set(p.category, (catMap.get(p.category) || 0) + 1);
    });
    const categoryData = Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));

    const statusData = [
      { name: 'Publié', value: publishedCount },
      { name: 'Brouillon', value: draftCount },
    ];

    return { categoryData, statusData };
  }, [s.cmsPosts, publishedCount, draftCount]);

  const mutedText = isLight ? '#71717a' : '#9CA3AF';
  const gridColor = isLight ? '#e4e4e7' : '#ffffff15';
  const cardBg = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5';

  return (
    <div className="space-y-8 animate-in duration-300" id="cms-editor">

      {/* ── Charts Section ──────────────────────────────────── */}
      <section className={`grid grid-cols-2 md:grid-cols-5 gap-4 p-4 rounded-xl border transition-colors duration-300 ${cardBg}`}>
        {[
          { icon: FileText, label: 'Total Articles', value: s.cmsPosts.length, color: 'text-[#1ABB9C]' },
          { icon: BookOpen, label: 'Publiés', value: publishedCount, color: 'text-emerald-400' },
          { icon: TrendingUp, label: 'Brouillons', value: draftCount, color: 'text-amber-400' },
          { icon: ThumbsUp, label: 'Likes', value: totalLikes, color: 'text-[#C9A84C]' },
          { icon: MessageSquare, label: 'Commentaires', value: totalComments, color: 'text-[#1A4A6B]' },
        ].map((kpi, i) => (
          <div key={i} className={`text-center py-1 ${i < 4 ? `md:border-r ${isLight ? 'border-gray-150' : 'border-white/5'}` : ''}`}>
            <kpi.icon className={`w-4 h-4 mx-auto mb-1 ${kpi.color}`} />
            <span className={`font-mono text-[9px] uppercase font-bold block mb-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{kpi.label}</span>
            <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      {/* ── Charts Row ──────────────────────────────────────── */}
      {s.cmsPosts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* BarChart: Articles par catégorie */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Articles par Catégorie</h5>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: mutedText }} />
                  <YAxis tick={{ fontSize: 9, fill: mutedText }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {categoryData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* PieChart: Statut */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Statut des Publications</h5>
            <SafeChartContainer className="h-48 min-h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {statusData.map((_, idx) => (
                      <Cell key={idx} fill={PIECHART_COLORS[idx % PIECHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} />              </PieChart>
            </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      )}

      {/* ── Existing Layout ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardBg}`}>
          <div className={`flex justify-between items-center border-b pb-2 ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
            <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Liste des dépêches et articles du CMS</h4>
            <button onClick={() => { s.setIsCreatingPost(true); s.setSelectedPostToEdit(null); s.setPostTitle(''); s.setPostSubtitle(''); s.setPostExcerpt(''); s.setPostContent(''); }}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded text-[10px] font-mono uppercase font-bold flex items-center gap-1 cursor-pointer text-white">
              <Plus className="w-3.5 h-3.5" /><span>Nouveau</span></button>
          </div>
          <div className="space-y-3">
            {s.cmsPosts.map((p) => {
              const isPublished = (p as any).status !== 'Brouillon';
              return (
                <div key={p.id} className={`p-3 border rounded-xl flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center text-xs ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/90 border-white/5'}`}>
                  <div>
                    <span className="text-[9px] text-[#C9A84C] font-bold font-mono uppercase">{p.category}</span>
                    <h5 className={`font-heading font-bold uppercase truncate max-w-sm ${isLight ? 'text-slate-800' : 'text-white'}`}>{p.title}</h5>
                    <p className={`font-mono text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Par {p.author} · {p.date}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => s.startEditPost(p)}
                      className="p-1 px-2.5 bg-sky-600/10 text-sky-400 hover:bg-sky-600/30 text-[9px] font-mono uppercase font-bold rounded flex items-center gap-1">
                      <Edit className="w-3 h-3" /><span>Éditer</span></button>
                    <button onClick={() => s.handleToggleCMSStatus(p.id)}
                      className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded ${isPublished ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>{isPublished ? 'Publié' : 'Brouillon'}</button>
                    <button onClick={() => s.handleDeletePost(p.id)} className="p-1 text-rose-400 hover:text-rose-300"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`} id="post-form-anchor">
          <h4 className={`font-heading text-sm uppercase font-semibold border-b pb-2 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}>
            {s.selectedPostToEdit ? 'Modifier la Dépêche' : 'Rédiger une Dépêche'}</h4>
          <form onSubmit={s.handleCreateOrEditPostSubmit} className="space-y-4 text-xs font-sans">
            {[{ label: 'Titre de la dépêche *', key: 'postTitle', val: s.postTitle, set: s.setPostTitle, req: true, ph: 'Ex: Lancement des hydroliennes...' },
              { label: 'Sous-titre accrocheur', key: 'postSubtitle', val: s.postSubtitle, set: s.setPostSubtitle, req: false, ph: 'Ex: Une technologie au fil de l\'eau...' }].map(f => (
              <div key={f.key}>
                <label className={`block text-[9px] font-mono uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`} htmlFor={f.key}>{f.label}</label>
                <input id={f.key} name={f.key} type="text" required={f.req} value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph}
                  className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900 focus:border-[#1ABB9C]' : 'bg-[#0D2B45] text-white border-white/10 focus:border-[#C9A84C]'}`} />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div><label className={`block text-[9px] font-mono uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`} htmlFor="blog-category">Catégorie</label>
                <select id="blog-category" name="category" value={s.postCategory} onChange={e => s.setPostCategory(e.target.value)}
                  className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`}>
                  {['Autonomisation', 'Éducation', 'Environnement', 'Urgence', 'Événement'].map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div>
              <div><label className={`block text-[9px] font-mono uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`} htmlFor="blog-author">Auteur</label>
                <input id="blog-author" name="author" type="text" value={s.postAuthor} onChange={e => s.setPostAuthor(e.target.value)}
                  className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
            </div>
            <div>
              <label className={`block text-[9px] font-mono uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`} htmlFor="blog-image">URL Image</label>
              <input id="blog-image" name="image" type="text" value={s.postImage} onChange={e => s.setPostImage(e.target.value)}
                className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
              <div className="mt-2">
                <DropZone
                  id="blog-image-upload"
                  fileUrl={s.postImage}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.postImage)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une image"
                  acceptedFormats="PNG, JPEG, WebP, GIF"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setPostImage(url), 'blog', 'post_')}
                  onDelete={() => s.deleteSupabaseImage(s.postImage)}
                  onClear={() => s.setPostImage('')}
                />
              </div>
            </div>
            <div><label className={`block text-[9px] font-mono uppercase mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`} htmlFor="postExcerpt">Résumé court *</label>
              <textarea id="postExcerpt" rows={2} required value={s.postExcerpt} onChange={e => s.setPostExcerpt(e.target.value)} placeholder="Rédigez l'introduction..."
                className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
            <div>
              <label className={`block text-[9px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                Corps du message (Éditeur de blocs) *
              </label>
              <ReportBlockEditor
                key={s.selectedPostToEdit?.id || (s.isCreatingPost ? 'new-post' : 'cms-post')}
                value={s.postContent}
                onChange={s.setPostContent}
                themeMode={t}
                onPublish={(status, scheduledAt) => {
                  console.info('[CMS Editor] Publication status:', status, scheduledAt);
                }}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
                {s.selectedPostToEdit ? 'Valider les modifications ⚡' : 'Publier maintenant ✈'}</button>
              {s.selectedPostToEdit && <button type="button" onClick={() => { s.setSelectedPostToEdit(null); s.setPostTitle(''); s.setPostSubtitle(''); s.setPostExcerpt(''); s.setPostContent(''); }}
                className="px-4 py-3 bg-red-600/20 text-red-400 rounded hover:bg-red-600/35 uppercase font-mono text-xs font-bold">Annuler</button>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
