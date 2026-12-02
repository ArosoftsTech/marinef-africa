import React from 'react';
import { FileText, Plus, Printer, Download, XCircle, Send, User, MapPin, Calendar, DollarSign, Users } from 'lucide-react';
import type { AdminState } from './useAdminState';
import { MissionOrder } from '../ngo/types';

const statusBadge = (status: MissionOrder['status']) => {
  switch (status) {
    case 'draft': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-gray-500/15 text-gray-400">Brouillon</span>;
    case 'approved': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-emerald-500/15 text-emerald-400">Approuvé</span>;
    case 'in_progress': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-blue-500/15 text-blue-400">En Cours</span>;
    case 'completed': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-[#C9A84C]/15 text-[#C9A84C]">Terminé</span>;
    case 'cancelled': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400">Annulé</span>;
  }
};

const nextStatus = (status: MissionOrder['status']): MissionOrder['status'] => {
  if (status === 'draft') return 'approved';
  if (status === 'approved') return 'in_progress';
  if (status === 'in_progress') return 'completed';
  if (status === 'completed') return 'draft';
  return 'draft';
};

const statusActionLabel = (status: MissionOrder['status']) => {
  if (status === 'draft') return '✓ Approuver';
  if (status === 'approved') return '▶ Démarrer';
  if (status === 'in_progress') return '✓ Terminer';
  if (status === 'completed') return '↻ Réouvrir';
  return '';
};

const roleLabel = (r: string) => {
  switch(r) {
    case 'moderator': return 'Modérateur'; case 'agent': return 'Agent Terrain';
    case 'member': return 'Membre ONG'; case 'cooperative': return 'Coopérative';
    case 'president': return 'Président'; case 'leadership': return 'Direction';
    case 'investigator': return 'Enquêteur'; default: return r;
  }
};

export default function AdminTabMissionOrders({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const [showForm, setShowForm] = React.useState(false);

  const orders = s.adminMissionOrders;

  return (
    <div className="space-y-8 animate-in duration-300" id="admin-mission-orders">
      {/* Header */}
      <div className={`p-6 rounded-xl border space-y-2 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>
          <FileText className="w-5 h-5 text-[#1ABB9C]" />Gestion des Ordres de Mission
        </h4>
        <p className={`text-xs ${t === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
          Créez, assignez et suivez les ordres de mission officiels pour les membres et agents terrain.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Brouillon', count: orders.filter(o => o.status === 'draft').length, color: 'text-gray-400' },
          { label: 'Approuvé', count: orders.filter(o => o.status === 'approved').length, color: 'text-emerald-400' },
          { label: 'En Cours', count: orders.filter(o => o.status === 'in_progress').length, color: 'text-blue-400' },
          { label: 'Terminé', count: orders.filter(o => o.status === 'completed').length, color: 'text-[#C9A84C]' },
          { label: 'Total', count: orders.length, color: t === 'light' ? 'text-slate-800' : 'text-white' },
        ].map(stat => (
          <div key={stat.label} className={`p-4 rounded-xl border text-center ${t === 'light' ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
            <span className={`font-mono text-xl font-bold ${stat.color}`}>{stat.count}</span>
            <span className={`block text-[9px] font-mono uppercase font-bold mt-0.5 ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: list */}
        <div className={`lg:col-span-7 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className="flex justify-between items-center border-b border-gray-200/40 pb-2">
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${t === 'light' ? 'text-slate-800' : 'text-[#C9A84C]'}`}>
              Registre ({orders.length})
            </h4>
            <button onClick={() => setShowForm(!showForm)}
              className="py-1 px-2.5 bg-[#1ABB9C] text-[#0D2B45] hover:bg-emerald-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1">
              <Plus className="w-3 h-3" /> {showForm ? 'Fermer' : 'Nouvel Ordre'}
            </button>
          </div>

          {/* Quick form inline */}
          {showForm && (
            <form onSubmit={s.adminHandleCreateMissionOrder} className={`p-4 rounded-xl border space-y-3 ${t === 'light' ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/90 border-[#C9A84C]/25'}`}>
              <h5 className="font-heading text-[10px] font-bold text-[#C9A84C] uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-3 h-3" /> Assigner un Ordre de Mission
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Intitulé *</label>
                  <input type="text" required placeholder="Mission d'inspection FEFA Bouaké"
                    value={s.adminMoTitle} onChange={e => s.setAdminMoTitle(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Assigné à *</label>
                  <select required value={s.adminMoAssigneeId} onChange={e => s.setAdminMoAssigneeId(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none cursor-pointer ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option value="">-- Choisir --</option>
                    {s.ngoMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name} — {roleLabel(m.role)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Région</label>
                  <input type="text" required value={s.adminMoRegion} onChange={e => s.setAdminMoRegion(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-[#C9A84C]'}`}>Début</label>
                  <input type="date" required value={s.adminMoStartDate} onChange={e => s.setAdminMoStartDate(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none font-mono ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-[#C9A84C]'}`}>Fin</label>
                  <input type="date" required value={s.adminMoEndDate} onChange={e => s.setAdminMoEndDate(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none font-mono ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div className="md:col-span-2">
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Description / Objectifs</label>
                  <textarea rows={2} value={s.adminMoDescription} onChange={e => s.setAdminMoDescription(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none resize-none ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Budget</label>
                  <input type="text" placeholder="Ex: 500 €" value={s.adminMoBudget} onChange={e => s.setAdminMoBudget(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} />
                </div>
                <div>
                  <label className={`block text-[9px] font-mono uppercase mb-0.5 font-bold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>Transport</label>
                  <select value={s.adminMoTransport} onChange={e => s.setAdminMoTransport(e.target.value)}
                    className={`w-full border rounded py-1.5 px-2 text-xs outline-none cursor-pointer ${t === 'light' ? 'bg-white border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option>Prise en charge fondation</option><option>Véhicule de service</option>
                    <option>Transport en commun</option><option>Vol / Avion</option>
                  </select>
                </div>
              </div>
              <button type="submit"
                className="w-full py-2 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-heading text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all cursor-pointer hover:shadow-lg flex items-center justify-center gap-2">
                <Send className="w-3.5 h-3.5" /> Générer l'Ordre de Mission
              </button>
            </form>
          )}

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {orders.map(order => {
              const isUnread = s.adminUnreadOrderIds.includes(order.id);
              return (
              <div key={order.id} className={`p-4 rounded-xl border transition-all ${isUnread ? 'border-l-2 border-l-[#C9A84C] border-t-[#C9A84C]/30 border-r-[#C9A84C]/30 border-b-[#C9A84C]/30' : ''} ${t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-slate-400' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/30'}`}>
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-[8px] text-[#C9A84C] font-bold">{order.orderNumber}</span>
                      {isUnread && <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-400 font-mono text-[7px] uppercase font-bold animate-pulse">Nouveau</span>}
                      {statusBadge(order.status)}
                      <span className={`text-[8px] font-mono ${t === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>Créé le {new Date(order.createdDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <h5 className={`font-heading text-sm font-bold uppercase leading-snug ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{order.title}</h5>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[10px] font-mono text-gray-400">
                      <span className="flex items-center gap-1"><User className="w-3 h-3" /> {order.assignedToName}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {order.region}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(order.startDate).toLocaleDateString('fr-FR')}</span>
                      {order.budget !== 'Non spécifié' && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> {order.budget}</span>}
                    </div>
                  </div>
                  <div className="flex flex-row md:flex-col gap-1.5 shrink-0">
                    <button onClick={() => s.adminHandlePrintMissionOrder(order)}
                      className="py-1 px-2.5 bg-[#C9A84C]/10 hover:bg-[#C9A84C]/20 text-[#C9A84C] font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer flex items-center gap-1">
                      <Printer className="w-3 h-3" /> Imprimer
                    </button>
                    <button onClick={() => s.adminHandleDownloadMissionOrder(order)}
                      className="py-1 px-2.5 bg-[#1ABB9C]/10 hover:bg-[#1ABB9C]/20 text-[#1ABB9C] font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer flex items-center gap-1">
                      <Download className="w-3 h-3" /> PDF
                    </button>
                    {order.status !== 'cancelled' && (
                      <button onClick={() => s.adminHandleUpdateMissionOrderStatus(order.id, nextStatus(order.status))}
                        className="py-1 px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer">
                        {statusActionLabel(order.status)}
                      </button>
                    )}
                    {isUnread && (
                      <button onClick={() => s.adminMarkMissionOrderAsRead(order.id)}
                        className="py-1 px-2.5 bg-[#C9A84C]/10 hover:bg-[#C9A84C]/20 text-[#C9A84C] font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer flex items-center gap-1">
                        ✓ Lu
                      </button>
                    )}
                    <button onClick={() => s.adminHandleDeleteMissionOrder(order.id)}
                      className="py-1 px-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer">
                      <XCircle className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );})}
            {orders.length === 0 && (
              <div className={`text-center py-12 italic text-xs space-y-2 ${t === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                <FileText className="w-8 h-8 mx-auto text-gray-600" />
                <p>Aucun ordre de mission pour le moment.</p>
                <p className="text-[10px]">Cliquez sur "Nouvel Ordre" pour en créer un.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Members reference */}
        <div className={`lg:col-span-5 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>
            <Users className="w-4 h-4 text-[#1ABB9C]" /> Membres disponibles ({s.ngoMembers.length})
          </h4>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {s.ngoMembers.map(m => (
              <div key={m.id} className={`p-3 rounded-xl border text-xs flex items-center gap-3 ${t === 'light' ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/70 border-white/5'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-sm shrink-0 ${t === 'light' ? 'bg-slate-200 text-slate-700' : 'bg-[#C9A84C]/20 text-[#C9A84C]'}`}>
                  {m.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-bold uppercase leading-tight ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{m.name}</p>
                  <span className={`text-[9px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                    {roleLabel(m.role)} · {m.organization || 'N/A'}
                    {m.status === 'inactive' && <span className="text-rose-400 ml-1">(inactif)</span>}
                  </span>
                </div>
                <span className={`text-[9px] font-mono ${t === 'light' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {orders.filter(o => o.assignedToId === m.id).length} ordre(s)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
