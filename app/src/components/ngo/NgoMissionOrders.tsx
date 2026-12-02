import { MissionOrder } from './types';
import { NgoMember } from '../../types';
import { FileText, Printer, Download, User, MapPin, Calendar, DollarSign } from 'lucide-react';

interface NgoMissionOrdersProps {
  missionOrders: MissionOrder[];
  currentUser: NgoMember | null;
  handlePrintMissionOrder: (order: MissionOrder) => void;
  handleDownloadMissionOrder: (order: MissionOrder) => void;
}

const statusBadge = (status: MissionOrder['status']) => {
  switch (status) {
    case 'draft': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-gray-500/15 text-gray-400">Brouillon</span>;
    case 'approved': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-emerald-500/15 text-emerald-400">Approuvé</span>;
    case 'in_progress': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-blue-500/15 text-blue-400">En Cours</span>;
    case 'completed': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-[#C9A84C]/15 text-[#C9A84C]">Terminé</span>;
    case 'cancelled': return <span className="px-2 py-0.5 rounded-full font-mono text-[8px] uppercase font-bold bg-rose-500/15 text-rose-400">Annulé</span>;
  }
};

export default function NgoMissionOrders(props: NgoMissionOrdersProps) {
  const { missionOrders, currentUser, handlePrintMissionOrder, handleDownloadMissionOrder } = props;
  const myOrders = missionOrders.filter(o => o.assignedToId === currentUser?.id);

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5">
        <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest flex items-center gap-2 mb-1">
          <FileText className="w-4 h-4 text-[#C9A84C]" />
          Mes Ordres de Mission
        </h4>
        <p className="text-gray-300 text-xs leading-normal">
          Consultez vos ordres de mission officiels assignés par l'administration et imprimez-les en format PDF.
        </p>
      </div>

      {/* My Orders */}
      {myOrders.length > 0 ? (
        <div className="bg-[#102D45]/60 p-5 rounded-2xl border border-[#1ABB9C]/15 space-y-4">
          <h5 className="font-heading text-xs font-bold text-[#1ABB9C] uppercase tracking-wider flex items-center gap-2">
            <User className="w-3.5 h-3.5" /> Mes Ordres de Mission ({myOrders.length})
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myOrders.map(order => (
              <div key={order.id} className="p-4 bg-[#091D2F] rounded-xl border border-[#1ABB9C]/10 hover:border-[#1ABB9C]/30 transition-all">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="font-mono text-[8px] text-[#C9A84C] font-bold">{order.orderNumber}</span>
                  {statusBadge(order.status)}
                </div>
                <h5 className="font-heading text-sm text-white font-bold uppercase leading-snug">{order.title}</h5>
                <p className="text-gray-400 text-[10px] font-sans mt-1 line-clamp-2">{order.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px] font-mono text-gray-500">
                  <span className="flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> {order.region}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-2.5 h-2.5" /> {new Date(order.startDate).toLocaleDateString('fr-FR')} - {new Date(order.endDate).toLocaleDateString('fr-FR')}</span>
                  {order.budget !== 'Non spécifié' && <span className="flex items-center gap-1"><DollarSign className="w-2.5 h-2.5" /> {order.budget}</span>}
                </div>
                {order.objectives && (
                  <p className="text-gray-500 text-[9px] font-sans mt-2 italic line-clamp-2 bg-[#0D243A]/30 p-2 rounded border border-white/5">
                    🎯 {order.objectives}
                  </p>
                )}
                <div className="mt-3 pt-3 border-t border-white/5 flex gap-2">
                  <button onClick={() => handlePrintMissionOrder(order)}
                    className="flex-1 py-1.5 bg-[#C9A84C]/10 hover:bg-[#C9A84C]/20 text-[#C9A84C] font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer flex items-center justify-center gap-1">
                    <Printer className="w-3 h-3" /> Imprimer
                  </button>
                  <button onClick={() => handleDownloadMissionOrder(order)}
                    className="flex-1 py-1.5 bg-[#1ABB9C]/10 hover:bg-[#1ABB9C]/20 text-[#1ABB9C] font-mono text-[8px] uppercase font-bold rounded transition-colors cursor-pointer flex items-center justify-center gap-1">
                    <Download className="w-3 h-3" /> Télécharger
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#102D45] p-8 rounded-2xl border border-white/5 text-center space-y-3">
          <FileText className="w-10 h-10 mx-auto text-gray-600" />
          <p className="text-gray-400 italic text-xs">
            Aucun ordre de mission ne vous a été assigné pour le moment.
          </p>
          <p className="text-[10px] text-gray-500 font-mono">
            Les ordres de mission sont émis par l'administration de la fondation.
          </p>
        </div>
      )}
    </div>
  );
}
