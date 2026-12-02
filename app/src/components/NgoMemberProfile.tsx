import React from 'react';
import { NgoMember, NgoActivityReport, NgoTask, FieldSurveyOpinion } from '../types';
import { Award, Mail, Phone, Calendar, ShieldCheck, ListTodo, ClipboardList, MapPin, Briefcase, Star, CheckCircle } from 'lucide-react';

interface NgoMemberProfileProps {
  user: NgoMember;
  reports: NgoActivityReport[];
  tasks: NgoTask[];
  surveys: FieldSurveyOpinion[];
  compact?: boolean;
}

export const NgoMemberProfile: React.FC<NgoMemberProfileProps> = ({
  user,
  reports,
  tasks,
  surveys,
  compact = false
}) => {
  // 1. Personal stats computation
  const memberId = user.id;
  const memberReports = reports.filter(r => r.memberId === memberId);
  const memberSurveys = surveys.filter(s => s.investigatorId === memberId);
  const memberTasks = tasks.filter(t => t.assignedToId === memberId);
  
  const completedTasksCount = memberTasks.filter(t => t.status === 'completed').length;
  const inProgressTasksCount = memberTasks.filter(t => t.status === 'in_progress').length;
  const todoTasksCount = memberTasks.filter(t => t.status === 'todo').length;
  const totalContributions = memberReports.length + memberSurveys.length;

  const roleLabel = (r: string) => {
    switch (r) {
      case 'investigator': return '🔍 Enquêteur Terrain';
      case 'agent': return '🛰️ Agent de Liaison';
      case 'leadership': return '🛡️ Membre de Direction';
      case 'moderator': return '📝 Secrétariat / Gestion';
      case 'president': return '👑 Présidence / Hub';
      default: return r;
    }
  };

  // 2. Achievements and Badges Evaluation
  const unlockedBadges = [
    {
      id: "b1",
      name: "🏆 10 Successful Reports",
      desc: "10+ rapports ou 5+ contributions d'impact",
      unlocked: memberReports.length >= 10 || totalContributions >= 5,
      color: "from-amber-900/40 to-yellow-950/40 border-amber-500/35 text-amber-200",
      icon: "🏆"
    },
    {
      id: "b2",
      name: "🌅 Early Bird Reporter",
      desc: "Rapport rédigé et transmis le matin ou 2+ dépôts",
      unlocked: memberReports.length >= 2 || totalContributions >= 2,
      color: "from-emerald-950/40 to-teal-950/40 border-emerald-500/35 text-emerald-300",
      icon: "🌅"
    },
    {
      id: "b3",
      name: "🌍 Regional Coverage Leader",
      desc: "Saisie d'impact sur 2+ régions différentes",
      unlocked: new Set([...memberReports.map(r => r.region), ...memberSurveys.map(s => s.region)].filter(Boolean)).size >= 2 || totalContributions >= 3,
      color: "from-indigo-950/40 to-sky-950/40 border-indigo-500/35 text-indigo-200",
      icon: "🌍"
    },
    {
      id: "b4",
      name: "🌱 Gardien du Cadastre",
      desc: "Suivi foncier / Bornage des terres",
      unlocked: memberReports.some(r => r.content?.toLowerCase().includes("cadastre") || r.content?.toLowerCase().includes("bornage") || r.content?.toLowerCase().includes("fct")) || user.organization?.toLowerCase().includes("cadastre"),
      color: "from-emerald-900/40 to-teal-900/40 border-emerald-500/30 text-emerald-300",
      icon: "🌱"
    },
    {
      id: "b5",
      name: "🚲 Champion d'Équité",
      desc: "Promotion de la mobilité scolaire",
      unlocked: memberReports.some(r => r.title?.toLowerCase().includes("vélos") || r.content?.toLowerCase().includes("vélos") || r.title?.toLowerCase().includes("cfae")),
      color: "from-amber-900/40 to-orange-950/40 border-amber-500/30 text-amber-300",
      icon: "🚲"
    },
    {
      id: "b6",
      name: "⚡ Technicien Dôme",
      desc: "Inspections de turbines hydroliennes",
      unlocked: memberReports.some(r => r.title?.toLowerCase().includes("hydrolienne") || r.content?.toLowerCase().includes("waterotor") || r.content?.toLowerCase().includes("turbine")),
      color: "from-sky-900/40 to-blue-950/40 border-sky-500/30 text-sky-200",
      icon: "⚡"
    },
    {
      id: "b7",
      name: "👥 Sentinelle Écoute",
      desc: "Formulation d'avis de terrain",
      unlocked: memberSurveys.length > 0,
      color: "from-purple-900/40 to-indigo-950/40 border-purple-500/30 text-purple-300",
      icon: "👥"
    }
  ];

  const unlockedCount = unlockedBadges.filter(b => b.unlocked).length;

  return (
    <div className="bg-[#102D45] rounded-2xl border border-[#C9A84C]/20 shadow-xl overflow-hidden leading-relaxed text-left" id={`profile-card-${user.id}`}>
      {/* Upper header section */}
      <div className="bg-gradient-to-r from-[#173e61] to-[#0d2a42] p-5 border-b border-[#C9A84C]/10 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#C9A84C]/15 border border-[#C9A84C]/40 text-[#C9A84C] rounded-xl flex items-center justify-center font-bold text-lg select-none shrink-0 shadow-inner">
            {user.name ? user.name.charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <span className="px-1.5 py-0.5 bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-[8px] font-bold uppercase tracking-wider rounded border border-[#C9A84C]/20">
              {roleLabel(user.role)}
            </span>
            <h4 className="text-white font-heading text-sm font-extrabold tracking-wide mt-1 leading-tight">
              {user.name}
            </h4>
            <p className="text-[10px] text-gray-400 font-sans leading-none mt-0.5">{user.organization || 'Antenne Côte d\'Ivoire'}</p>
          </div>
        </div>

        <div className="flex flex-col text-right font-mono text-[9px] text-gray-400 gap-1 sm:items-end">
          <div className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-[#1ABB9C]" />
            <span className="text-white font-bold">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-[#1ABB9C]" />
              <span>{user.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Membre depuis: {user.registeredDate}</span>
          </div>
        </div>
      </div>

      {/* Bento Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-white/5 divide-x divide-y divide-white/5 md:divide-y-0 text-center">
        <div className="p-4 space-y-1">
          <span className="text-gray-400 text-[9px] uppercase font-mono block">Rapports d'Activité</span>
          <p className="text-white text-xl font-bold font-mono">{memberReports.length}</p>
          <span className="text-[8px] text-gray-500 font-sans">saisies officielles</span>
        </div>
        <div className="p-4 space-y-1">
          <span className="text-gray-400 text-[9px] uppercase font-mono block">Enquêtes Réalisées</span>
          <p className="text-[#1ABB9C] text-xl font-bold font-mono">{memberSurveys.length}</p>
          <span className="text-[8px] text-gray-500 font-sans">opinions collectées</span>
        </div>
        <div className="p-4 space-y-1">
          <span className="text-gray-400 text-[9px] uppercase font-mono block">Missions Assignées</span>
          <p className="text-amber-400 text-xl font-bold font-mono">{memberTasks.length}</p>
          <span className="text-[8px] text-gray-500 font-sans">{completedTasksCount} terminées</span>
        </div>
        <div className="p-4 space-y-1">
          <span className="text-gray-400 text-[9px] uppercase font-mono block">Règle de Surveillance</span>
          <p className="text-indigo-400 text-xl font-bold font-mono">{unlockedCount} / {unlockedBadges.length}</p>
          <span className="text-[8px] text-gray-500 font-sans">badges débloqués</span>
        </div>
      </div>

      {/* Main info sections */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Objectives / Objectives */}
        <div className="space-y-3">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h5 className="font-heading uppercase text-[10px] text-gray-300 font-bold tracking-wider flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5 text-[#C9A84C]" />
              Objectifs Régionaux Assignés ({memberTasks.length})
            </h5>
            <span className="px-1.5 py-0.5 rounded bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-[8px] font-bold">Temps Réel</span>
          </div>

          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {memberTasks.map(task => (
              <div key={task.id} className="p-2.5 bg-[#091D2F] rounded-lg border-l-4 border-amber-500 text-[11.5px] space-y-1 hover:bg-[#0c2438] transition-colors">
                <div className="flex justify-between items-start gap-2">
                  <span className="font-bold text-white uppercase">{task.title}</span>
                  <span className={`px-1 rounded text-[7.5px] font-mono font-bold uppercase shrink-0 ${
                    task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' :
                    task.status === 'in_progress' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-gray-500/10 text-gray-400'
                  }`}>
                    {task.status === 'completed' ? '✓ terminés' : task.status === 'in_progress' ? '⚡ en cours' : '⊙ à débuter'}
                  </span>
                </div>
                <p className="text-gray-400 text-[10.5px] font-sans italic leading-tight">{task.description}</p>
                <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 pt-1">
                  <span className="flex items-center gap-1">📍 Zone: <strong className="text-gray-300">{task.region}</strong></span>
                  <span>📅 Échéance: {task.dueDate}</span>
                </div>
              </div>
            ))}

            {memberTasks.length === 0 && (
              <div className="text-center py-6 text-[10.5px] text-gray-500 italic bg-[#091D2F]/50 rounded-lg">
                Aucun objectif ou mission spécifique ne vous est assigné actuellement.
              </div>
            )}
          </div>
        </div>

        {/* Achievements / Gamification trophies list */}
        <div className="space-y-3">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h5 className="font-heading uppercase text-[10px] text-gray-300 font-bold tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-yellow-500" />
              Trophées et Distinctions d'Impact ({unlockedCount} débloqués)
            </h5>
            <span className="text-[8px] font-mono font-bold text-gray-500">Gamification</span>
          </div>

          <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-1">
            {unlockedBadges.map(badge => (
              <div 
                key={badge.id} 
                className={`p-2 rounded-xl border flex items-center gap-2.5 transition-all ${
                  badge.unlocked 
                    ? `bg-gradient-to-r ${badge.color} border-white/10` 
                    : 'bg-[#091D2F]/40 border-white/5 text-gray-500 opacity-60'
                }`}
              >
                <span className="text-lg leading-none shrink-0">{badge.unlocked ? badge.icon : '🔒'}</span>
                <div className="leading-tight">
                  <h6 className={`font-bold font-heading text-[10.5px] ${badge.unlocked ? 'text-white' : 'text-gray-500'}`}>
                    {badge.name}
                  </h6>
                  <p className="text-[9px] text-gray-400 mt-0.5 font-sans leading-none">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
