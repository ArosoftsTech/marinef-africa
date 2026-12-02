import { useState, useEffect, useMemo } from 'react';
import { Search, Mail, Phone, Calendar, Users, Building, BadgeAlert, Award } from 'lucide-react';
import { getNgoMembers, saveNgoMembers } from '../lib/db';
import { NgoMember } from '../types';

export default function VolunteerDirectory() {
  const [members, setMembers] = useState<NgoMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Load from local storage index DB
  useEffect(() => {
    const handleUpdate = () => {
      setMembers(getNgoMembers());
    };
    handleUpdate();
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  // Filter lists based on search and selected categories
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.organization || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.phone || '').includes(searchQuery);
      
      const matchesRole = selectedRole === 'all' || member.role === selectedRole;
      const matchesStatus = selectedStatus === 'all' || member.status === selectedStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [members, searchQuery, selectedRole, selectedStatus]);

  // Translate roles into elegant French descriptions
  const getRoleLabel = (role: NgoMember['role']) => {
    switch (role) {
      case 'moderator': return 'Modérateur';
      case 'agent': return 'Agent de Terrain';
      case 'member': return 'Bénévole';
      case 'cooperative': return 'Groupement Coopératif';
      case 'president': return 'Président Local';
      case 'investigator': return 'Enquêteur Certifié';
      case 'leadership': return 'Membre de Direction';
      case 'diplomate': return 'Diplômate';
      case 'representant_region': return 'Rep Régional';
      default: return 'Bénévole Actif';
    }
  };

  const getRoleBadgeStyle = (role: NgoMember['role']) => {
    switch (role) {
      case 'leadership':
      case 'president':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'moderator':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'investigator':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'agent':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cooperative':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'diplomate':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'representant_region':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 md:p-8 shadow-xl mt-8 text-left" id="volunteers-directory-root">
      
      {/* Directory Title Banner */}
      <div className="border-b border-gray-100 pb-5 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#C9A84C] mb-1">
            <Award className="w-5 h-5" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">Annuaire Souverain</span>
          </div>
          <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] font-bold uppercase tracking-wide">
            Annuaire Officiel des Bénévoles & Membres d'Élite
          </h3>
          <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
            Consultez la liste complète des agents, boursiers, tuteurs et coordonnateurs officiels de la fondation engagés à travers le continent africain.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 border border-gray-150 rounded-xl px-4 py-3 shrink-0">
          <Users className="w-5 h-5 text-[#C9A84C]" />
          <div>
            <span className="text-gray-400 font-mono text-[9px] uppercase block">Total Certifiés</span>
            <span className="text-[#0D2B45] font-mono font-bold text-lg">{members.length} Actifs Officiels</span>
          </div>
        </div>
      </div>

      {/* Search & Filters Controls Block */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
        
        {/* Search Input Box */}
        <div className="relative md:col-span-6">
          <Search className="absolute left-3 top-3 w-4 h-4 text-[#C9A84C]" />
          <input
            type="text"
            placeholder="Rechercher par nom, email, institution ou téléphone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 text-gray-800 border border-gray-200 rounded-lg text-xs outline-none focus:border-[#C9A84C] shadow-sm font-sans"
          />
        </div>

        {/* Role Type Dropdown selector */}
        <div className="relative md:col-span-3">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full bg-slate-50 text-gray-800 border border-gray-200 rounded-lg p-2 md:py-2.5 text-xs outline-none focus:border-[#C9A84C] font-mono cursor-pointer"
          >
            <option value="all">Tous les rôles d'impact</option>
            <option value="moderator">Modérateurs</option>
            <option value="agent">Agents de Terrain</option>
            <option value="member">Bénévoles</option>
            <option value="cooperative">Coopératives</option>
            <option value="investigator">Enquêteurs Certifiés</option>
            <option value="leadership">Équipe Directrice</option>
          </select>
        </div>

        {/* Status Dropdown selector */}
        <div className="relative md:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-50 text-gray-800 border border-gray-200 rounded-lg p-2 md:py-2.5 text-xs outline-none focus:border-[#C9A84C] font-mono cursor-pointer"
          >
            <option value="all">Soustrait ou Actifs</option>
            <option value="active">Actifs (En mission)</option>
            <option value="inactive">Inactifs (En attente)</option>
          </select>
        </div>

      </div>

      {/* Grid List of Members Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMembers.map((member) => (
          <div 
            key={member.id} 
            className="bg-slate-50 border border-gray-150 hover:border-[#C9A84C]/45 rounded-xl p-5 flex flex-col justify-between hover:shadow-lg transition-all duration-300 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-2 h-full bg-[#C9A84C]/0 group-hover:bg-[#C9A84C]/40 transition-[background-color] duration-300"></div>
            
            {/* Card Content Top part */}
            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                {/* Simulated Avatar Visual representation */}
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] text-[#E8D5A3] flex items-center justify-center font-mono font-bold text-sm shadow border border-white/10 shrink-0">
                  {getInitials(member.name)}
                </div>
                
                <div className="text-left select-none w-full">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-heading text-xs font-bold text-[#0D2B45] uppercase tracking-wide truncate max-w-[130px]" title={member.name}>
                      {member.name}
                    </h4>
                    {/* Active/Inactive dot */}
                    <span 
                      className={`h-2 w-2 rounded-full shrink-0 ${member.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} 
                      title={member.status === 'active' ? 'Statut : Certifié Actif' : 'Statut : Hors-service'}
                    />
                  </div>
                  
                  {/* Role and organization badges */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className={`text-[7.5px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded border ${getRoleBadgeStyle(member.role)}`}>
                      {getRoleLabel(member.role)}
                    </span>
                    {member.status === 'active' && (
                      <span className="text-[7.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border bg-emerald-50 border-emerald-100 text-emerald-700 font-extrabold">
                        Actif OK
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Details table description */}
              <div className="space-y-2 text-[11px] text-gray-600 border-t border-gray-150/60 pt-3">
                
                {member.organization && (
                  <div className="flex items-start gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#C9A84C] shrink-0 mt-0.5" />
                    <span><strong>Antenne :</strong> {member.organization}</span>
                  </div>
                )}

                <div className="flex items-start gap-1.5 text-gray-500 font-mono text-[10px]">
                  <Calendar className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
                  <span>Enregistré le : {member.registeredDate}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions at bottom of card */}
            <div className="mt-5 pt-3 border-t border-dashed border-gray-150 flex gap-2">
              <a 
                href={`mailto:${member.email}`}
                className="flex-1 py-1.5 bg-white border border-gray-200 hover:border-[#C9A84C]/40 text-[#0D2B45] font-mono text-[9px] font-bold uppercase text-center rounded duration-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Mail className="w-3 h-3 text-[#C9A84C]" />
                <span>Email d'Impact</span>
              </a>
              {member.phone && (
                <a 
                  href={`tel:${member.phone}`}
                  className="px-2.5 py-1.5 bg-white border border-gray-200 hover:border-[#C9A84C]/40 text-[#0D2B45] font-mono text-[9px] font-bold uppercase text-center rounded duration-200 flex items-center justify-center cursor-pointer"
                  title="Appeler par téléphone"
                >
                  <Phone className="w-3 h-3 text-[#C9A84C]" />
                </a>
              )}
            </div>

          </div>
        ))}

        {filteredMembers.length === 0 && (
          <div className="col-span-full text-center py-10 bg-slate-50 border border-dashed border-gray-200 rounded-xl">
            <BadgeAlert className="w-8 h-8 text-[#C9A84C] mx-auto mb-2" />
            <p className="text-[#0D2B45] font-heading font-medium uppercase text-xs">Aucun membre ne correspond à votre recherche</p>
            <p className="text-gray-400 text-[10px] whitespace-pre-line mt-1">Modifiez vos filtres ou contactez le dôme d'Abidjan.</p>
          </div>
        )}
      </div>

    </div>
  );
}
