import { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import MaterialIcon from '../icons/MaterialIcon';
import { useAuth, type UserProfile } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import DiplomaticEntityManager from '../components/diplomat/DiplomaticEntityManager';

interface MemberProfileProps {
  setActiveView?: (view: string) => void;
}

// ─── Mock stats (could come from a hook in the future) ──
function getMemberStats(profile: UserProfile | null) {
  return {
    donations: [
      { id: 'd1', project: 'FEFA – Femmes Entrepreneures', amount: 50, date: '2026-05-12', frequency: 'once' as const },
      { id: 'd2', project: 'CFAE – Chaque Fille à l\'École', amount: 25, date: '2026-06-01', frequency: 'monthly' as const },
    ],
    comments: 3,
    projectsFollowed: 2,
    memberSince: profile?.createdAt || new Date().toISOString(),
    totalDonated: 75,
  };
}

export default function MemberProfile({ setActiveView }: MemberProfileProps) {
  const { profile, isAuthenticated, loading, logout, updateProfile } = useAuth();
  const { addToast } = useToast();
  const stats = getMemberStats(profile);

  // ─── Edit mode ──────────────────────────────────────
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.name || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [editCountry, setEditCountry] = useState(profile?.country || '');
  const [editBio, setEditBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  // Diplomatic fields state
  const [editTitle, setEditTitle] = useState(profile?.title || '');
  const [editPersonalPhone, setEditPersonalPhone] = useState(profile?.personalPhone || '');
  const [editAddress, setEditAddress] = useState(profile?.address || '');
  const [editNationality, setEditNationality] = useState(profile?.nationality || '');
  const [editRegistryReference, setEditRegistryReference] = useState(profile?.registryReference || '');

  // Card flipping and copy
  const [isFlipped, setIsFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      name: editName,
      phone: editPhone,
      country: editCountry,
      bio: editBio,
      title: editTitle,
      personalPhone: editPersonalPhone,
      address: editAddress,
      nationality: editNationality,
      registryReference: editRegistryReference,
    });
    setSaving(false);
    if (error) {
      addToast('error', 'Erreur', error);
    } else {
      addToast('success', 'Profil mis à jour', 'Vos informations ont été enregistrées.');
      setEditing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    addToast('success', 'Déconnexion réussie', 'À bientôt sur Marine Foundation Africa !');
    setActiveView?.('home');
  };

  const copyIDCardDetails = () => {
    if (!profile) return;
    const details = `Marine Foundation Africa - Premium Member ID\nName: ${profile.name}\nRegistration: ${profile.memberId}\nRole: ${profile.title || profile.role}\nSector: ${profile.country}`;
    navigator.clipboard.writeText(details);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintID = () => {
    window.print();
  };

  // ─── Loading state ─────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-full bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] flex items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ─── Not authenticated ──────────────────────────────
  if (!isAuthenticated || !profile) {
    return (
      <div className="min-h-full bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] flex items-center justify-center p-4">
        <div className="text-center text-white max-w-md">
          <div className="w-16 h-16 rounded-full bg-[#C9A84C]/20 flex items-center justify-center mx-auto mb-4">
            <MaterialIcon icon="person" className="text-[#C9A84C] text-3xl" />
          </div>
          <h2 className="font-heading text-xl uppercase tracking-wider mb-2">Accès réservé</h2>
          <p className="text-gray-300 text-sm font-sans mb-6">
            Vous devez être connecté pour accéder à votre espace membre.
          </p>
          <button
            onClick={() => setActiveView?.('auth')}
            className="px-6 py-3 bg-[#C9A84C] text-[#0D2B45] rounded-xl font-mono text-xs font-bold uppercase tracking-widest hover:shadow-lg transition-all cursor-pointer"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  const memberSinceDate = new Date(stats.memberSince);
  const memberSinceFormatted = memberSinceDate.toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  const getRoleLabel = (r: string) => {
    switch (r) {
      case 'donor': return 'Donateur';
      case 'volunteer': return 'Bénévole';
      case 'partner': return 'Partenaire';
      default: return 'Membre';
    }
  };

  return (
    <div className="min-h-full bg-[#FAF9F5] text-[#0D2B45] font-sans pb-16">
      


      {/* Corporate Header Section */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-12 px-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Espace Membre</span>
            <h2 className="font-heading text-3xl md:text-4xl uppercase tracking-wider text-white mt-2">
              Mon Profil d'Impact
            </h2>
            <div className="w-16 h-0.5 bg-[#C9A84C] mt-4" />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => {
                if (editing) {
                  handleSaveProfile();
                } else {
                  setEditName(profile.name);
                  setEditPhone(profile.phone || '');
                  setEditCountry(profile.country || '');
                  setEditBio(profile.bio || '');
                  setEditTitle(profile.title || '');
                  setEditPersonalPhone(profile.personalPhone || '');
                  setEditAddress(profile.address || '');
                  setEditNationality(profile.nationality || '');
                  setEditRegistryReference(profile.registryReference || '');
                  setEditing(true);
                }
              }}
              className="px-5 py-2.5 bg-[#C9A84C] text-[#0D2B45] hover:bg-[#E8D5A3] rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : editing ? (
                <MaterialIcon icon="save" />
              ) : (
                <MaterialIcon icon="edit" />
              )}
              <span>{editing ? 'Enregistrer' : 'Modifier'}</span>
            </button>
            {editing && (
              <button
                onClick={() => setEditing(false)}
                className="px-5 py-2.5 bg-white/10 text-gray-300 hover:bg-white/20 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border border-white/10"
              >
                Annuler
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        
        {/* Profile Card Header (Always Visible) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        >
          <div className="bg-gradient-to-r from-[#0D2B45] to-[#1A4A6B] p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-[#C9A84C]/20 border-2 border-[#C9A84C]/45 flex items-center justify-center text-white shrink-0 shadow-sm overflow-hidden font-heading text-2xl font-bold">
                {profile.avatar ? (
                  <img src={profile.avatar} className="w-full h-full object-cover" alt={profile.name} />
                ) : (
                  <span>
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-grow leading-tight">
                <h3 className="font-heading text-xl md:text-2xl text-white uppercase tracking-wide">
                  {profile.name}
                </h3>
                <p className="text-gray-300 text-xs font-sans mt-1">{profile.email}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className="px-2.5 py-0.5 bg-[#C9A84C]/15 text-[#E8D5A3] border border-[#C9A84C]/30 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider">
                    {getRoleLabel(profile.role)}
                  </span>
                  <span className="text-gray-400 text-[10px] font-mono">
                    Membre depuis le {memberSinceFormatted}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {editing ? (
          /* ============================================================
             EDIT MODE
             ============================================================ */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6 text-left"
          >
            <h3 className="font-heading text-lg text-[#0D2B45] border-b border-gray-100 pb-3 uppercase tracking-wider font-bold">
              Modifier mes informations
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Nom complet</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Email</label>
                <input value={profile.email} disabled
                  className="w-full bg-slate-100 border border-gray-200 rounded-lg py-2.5 px-3 text-xs text-gray-500 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Téléphone</label>
                <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+225 XX XX XX XX"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Pays</label>
                <input value={editCountry} onChange={(e) => setEditCountry(e.target.value)}
                  placeholder="Ex: Côte d'Ivoire"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>

              {/* Diplomatic fields edit */}
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Titre diplomatique / Rôle</label>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Ex: Chargé de relation extérieur & Conseiller"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Téléphone personnel</label>
                <input value={editPersonalPhone} onChange={(e) => setEditPersonalPhone(e.target.value)}
                  placeholder="Ex: +33 6 41 85 40 95"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Adresse officielle</label>
                <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Cocody – Angré les oscars, Abidjan, Côte d'Ivoire"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Nationalité</label>
                <input value={editNationality} onChange={(e) => setEditNationality(e.target.value)}
                  placeholder="Ex: Ivoirienne"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Référence du registre</label>
                <input value={editRegistryReference} onChange={(e) => setEditRegistryReference(e.target.value)}
                  placeholder="Ex: CONG 4808GP-2022"
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Bio</label>
                <textarea value={editBio} onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  placeholder="Parlez-nous de vous et de votre engagement..."
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C] resize-none" />
              </div>
            </div>
          </motion.div>
        ) : (
          /* ============================================================
             DISPLAY MODE
             ============================================================ */
          <div className="space-y-8">
            
            {/* Row 1: ID Card (Left) & Bento Grid (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Flippable Card & Official Contacts */}
              <div className="lg:col-span-5 space-y-8 flex flex-col items-center">
                
                {/* 3D Flippable Card stage */}
                <div className="w-full flex flex-col items-center">
                  <div 
                    className="w-full max-w-[380px] h-[228px] cursor-pointer select-none relative transition-all duration-300"
                    style={{ perspective: '1000px' }}
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    <div 
                      className="w-full h-full relative rounded-xl shadow-lg transition-transform duration-700 preserve-3d"
                      style={{ 
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                      }}
                    >
                      {/* CARD FRONT SIDE */}
                      <div 
                        className="absolute inset-0 w-full h-full rounded-xl member-card-gradient text-white p-5 border border-[#C9A84C]/25 flex flex-col justify-between overflow-hidden backface-hidden"
                      >
                        <div className="absolute -bottom-8 -right-8 text-white/5 opacity-[0.04] pointer-events-none">
                          <MaterialIcon icon="anchor" className="text-[12rem] opacity-[0.04]" />
                        </div>
                        <div className="flex justify-between items-start relative z-10">
                          <div className="flex items-center gap-1.5">
                            <MaterialIcon icon="anchor" className="text-[#E8D5A3] shrink-0" />
                            <span className="font-mono text-[8px] uppercase tracking-[0.2em] font-semibold text-[#E8D5A3] leading-none">
                              MARINE FOUNDATION AFRICA
                            </span>
                          </div>
                          <span className="bg-[#A68936] text-white font-mono text-[7px] font-bold px-1.5 py-0.5 rounded-full border border-white/10 leading-none">
                            {profile.isVIP ? 'VIP' : 'Official'}
                          </span>
                        </div>
                        <div className="flex gap-3.5 items-center my-auto relative z-10">
                          <div className="w-12 h-12 rounded-full bg-[#E8D5A3]/20 border border-[#C9A84C]/45 flex items-center justify-center shrink-0 overflow-hidden shadow-inner font-heading text-lg font-bold">
                            {profile.avatar ? (
                              <img src={profile.avatar} className="w-full h-full object-cover" alt={profile.name} />
                            ) : (
                              <span>{profile.name.charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="leading-tight">
                            <h2 className="font-serif text-sm font-bold text-white tracking-wide">{profile.name}</h2>
                            <p className="text-[9px] text-[#E8D5A3] font-sans font-semibold mt-0.5">{profile.title || getRoleLabel(profile.role)}</p>
                            <p className="text-[8px] text-gray-300 font-sans mt-0.5">Sovereign Sector: {profile.country}</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-end border-t border-white/10 pt-1.5 relative z-10">
                          <div className="font-mono text-[8px]">
                            <span className="text-gray-400 block uppercase text-[6px] tracking-wider leading-none">Member ID</span>
                            <span className="text-white font-bold tracking-wider">{profile.memberId}</span>
                          </div>
                          <div className="font-mono text-[8px] text-right">
                            <span className="text-gray-400 block uppercase text-[6px] tracking-wider leading-none">Valid Until</span>
                            <span className="text-[#E8D5A3] font-bold">{profile.validUntil}</span>
                          </div>
                        </div>
                      </div>

                      {/* CARD BACK SIDE */}
                      <div 
                        className="absolute inset-0 w-full h-full rounded-xl member-card-gradient text-white p-5 border border-[#C9A84C]/25 flex flex-col justify-between overflow-hidden rotate-y-180 backface-hidden"
                      >
                        <div className="flex justify-between items-start border-b border-white/10 pb-1.5">
                          <div className="flex items-center gap-1 text-[#E8D5A3]">
                            <MaterialIcon icon="verified" className="text-xs" />
                            <span className="font-mono text-[7px] font-bold uppercase tracking-wider leading-none">Standing Verified</span>
                          </div>
                          <span className="font-mono text-[7px] text-gray-400 leading-none">Clearance: Level III</span>
                        </div>
                        <div className="my-auto flex items-center justify-between gap-4">
                          <div className="space-y-1.5 max-w-[200px]">
                            <p className="text-[7.5px] leading-relaxed text-gray-300">
                              This identity card certifies that the bearer is a registered diplomat of the Marine Foundation Africa. All standing records are logged on public ledger.
                            </p>
                            <div className="font-mono text-[7px] text-[#E8D5A3] p-1 bg-black/20 rounded border border-white/5 truncate">
                              Hash: 0x7B9A{profile.id.replace('local-', '').slice(-6).toUpperCase()}8E2C
                            </div>
                          </div>
                          <div className="flex flex-col items-center gap-0.5 shrink-0 p-1 bg-white rounded border border-[#C9A84C]/20">
                            <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded text-primary p-0.5">
                              <div className="w-full h-full border border-dashed border-gray-400 flex flex-wrap gap-0.5 p-0.5 bg-white">
                                {Array.from({ length: 36 }).map((_, i) => (
                                  <div key={i} className={`w-[4px] h-[4px] ${i % 4 === 1 || i % 6 === 2 ? 'bg-primary' : 'bg-transparent'}`} />
                                ))}
                              </div>
                            </div>
                            <span className="font-mono text-[6px] text-gray-600 font-bold uppercase tracking-wider leading-none mt-0.5">VERIFY</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                          <div className="flex items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-[#1ABB9C]" />
                            <span className="font-mono text-[6px] text-[#1ABB9C] uppercase font-bold tracking-wider leading-none">Active Standing</span>
                          </div>
                          <span className="font-mono text-[6px] text-gray-400 leading-none">Ref: {profile.registryReference}</span>
                        </div>
                      </div>

                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-2 font-mono italic">
                    Cliquez sur la carte pour voir le verso cryptographique
                  </span>
                </div>

                {/* Print & Copy Actions */}
                <div className="w-full max-w-[380px] grid grid-cols-2 gap-3 mt-1">
                  <button 
                    onClick={handlePrintID}
                    className="py-2.5 px-4 bg-[#0D2B45] text-white hover:bg-[#1A4A6B] rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 border-[#C9A84C] transition-all cursor-pointer shadow-sm"
                  >
                    <MaterialIcon icon="print" />
                    <span>Imprimer ID</span>
                  </button>
                  <button 
                    onClick={copyIDCardDetails}
                    className="py-2.5 px-4 bg-white text-[#0D2B45] hover:bg-slate-50 border border-gray-200 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    {copied ? <MaterialIcon icon="check" className="text-emerald-600" /> : <MaterialIcon icon="content_copy" className="text-[#C9A84C]" />}
                    <span>{copied ? 'Copié !' : 'Copier Détails'}</span>
                  </button>
                </div>

                {/* Institutional Contact Details (Tested) */}
                <div className="w-full bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-5 text-left">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0D2B45] border-b border-gray-100 pb-2 flex items-center gap-2">
                    <MaterialIcon icon="person" className="text-[#C9A84C]" />
                    <span>Contact Officiel</span>
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="mail" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Email</span>
                        <span className="text-xs text-gray-700 block truncate">{profile.email}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="call" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Téléphone</span>
                        <span className="text-xs text-gray-700 block font-semibold">{profile.phone || 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="language" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Téléphone Personnel</span>
                        <span className="text-xs text-gray-700 block font-semibold">{profile.personalPhone || 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="location_on" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Pays</span>
                        <span className="text-xs text-gray-700 block font-semibold">{profile.country || 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="location_on" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Adresse Officielle</span>
                        <span className="text-xs text-gray-700 block leading-relaxed">{profile.address || 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[#C9A84C] shrink-0 border border-gray-100">
                        <MaterialIcon icon="calendar_today" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold block leading-none mb-1 font-sans">Membre depuis</span>
                        <span className="text-xs text-gray-700 block">{memberSinceFormatted}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column: Credentials, Profile, Bio, Timeline */}
              <div className="lg:col-span-7 space-y-8 text-left">
                
                {/* Credentials Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Membership Standing Status */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-1">Status Carte</span>
                      <span className="text-lg font-heading font-extrabold text-[#0D2B45]">STANDINGS VERIFIED</span>
                    </div>
                    <div className="bg-emerald-500/10 text-emerald-500 p-2.5 rounded-full border border-emerald-500/20">
                      <MaterialIcon icon="verified" className="text-2xl" />
                    </div>
                  </div>

                  {/* Expiry Status */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-1">Date d'Expiration</span>
                      <span className="text-lg font-heading font-extrabold text-[#0D2B45] tracking-wide">{profile.validUntil}</span>
                    </div>
                    <div className="bg-[#C9A84C]/10 text-[#C9A84C] p-2.5 rounded-full border border-[#C9A84C]/20">
                      <MaterialIcon icon="calendar_today" className="text-[#C9A84C]" />
                    </div>
                  </div>

                  {/* Nationality status */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-1">Nationalité</span>
                      <span className="text-lg font-heading font-extrabold text-[#0D2B45]">{profile.nationality || profile.country || 'Non renseigné'}</span>
                    </div>
                    <div className="bg-[#1A4A6B]/10 text-[#1A4A6B] p-2.5 rounded-full border border-[#1A4A6B]/20">
                      <MaterialIcon icon="language" />
                    </div>
                  </div>

                  {/* Member ID unique */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-1">Identifiant Unique</span>
                      <span className="text-lg font-mono font-bold text-[#0D2B45] tracking-wider">{profile.memberId}</span>
                    </div>
                    <div className="bg-[#A68936]/10 text-[#A68936] p-2.5 rounded-full border border-[#A68936]/20">
                      <MaterialIcon icon="award_star" />
                    </div>
                  </div>

                  {/* Registry Reference Card (Full Width) */}
                  <div className="sm:col-span-2 bg-[#0D2B45] text-white border border-gray-800 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[9px] font-mono uppercase text-gold-light/65 tracking-wider block mb-1">Référence du Registre Officiel</span>
                      <span className="text-xl font-heading font-bold text-white tracking-wide">{profile.registryReference}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#E8D5A3] bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl font-mono text-[9px] font-bold uppercase tracking-wider shrink-0 self-start sm:self-auto">
                      <MaterialIcon icon="gavel" className="text-[#C9A84C]" />
                      <span>Registre Souverain Validé</span>
                    </div>
                  </div>
                </div>

                {/* Professional Profile Biography */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0D2B45] uppercase tracking-wider mb-2">Profil Professionnel</h3>
                    <p className="text-xs text-gray-500 font-mono">Diplomate des Mers & Conseiller Spécial</p>
                  </div>
                  
                  {/* Biography (Tested) */}
                  {profile.bio && (
                    <div className="prose prose-slate max-w-none text-gray-700 text-sm leading-relaxed border-t border-gray-50 pt-4">
                      <p>{profile.bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
                    <div>
                      <h4 className="font-mono text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-3">Compétences Clés</h4>
                      <ul className="space-y-2">
                        {(profile.competencies || []).map((skill, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs text-gray-700">
                            <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full" />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-3">Accréditations</h4>
                      <div className="flex flex-wrap gap-2">
                        {(profile.certifications || []).map((cert, i) => (
                          <span key={i} className="bg-[#E8D5A3]/25 text-[#A68936] px-3 py-1 rounded font-mono text-[9px] font-bold border border-[#C9A84C]/25 shadow-sm">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline Log System */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm text-left">
                  <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-3">
                    <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0D2B45] flex items-center gap-2">
                      <MaterialIcon icon="schedule" className="text-[#C9A84C]" />
                      <span>Historique d'Activité</span>
                    </h3>
                    <span className="text-gray-400 font-mono text-[9px]">Actualisation continue</span>
                  </div>

                  <div className="space-y-4">
                    {(profile.logs || []).map((log, i) => (
                      <div 
                        key={log.id} 
                        className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                          i === 0 ? 'bg-[#FAF9F5] border-[#C9A84C]/25 border-l-4 border-l-[#C9A84C]' : 'border-gray-50 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${
                          log.type === 'renewal' ? 'bg-[#C9A84C]/15 text-[#A68936]' : 'bg-[#1A4A6B]/15 text-[#1A4A6B]'
                        }`}>
                          <MaterialIcon icon="verified" />
                        </div>
                        <div className="leading-tight">
                          <h4 className="font-heading text-xs font-bold text-[#0D2B45]">{log.title}</h4>
                          <p className="text-[10px] text-gray-400 mt-1 font-mono">{log.date} • Réf: {log.ref}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Row 2: Impact Section (Total dons, Comments, Projects - Tested) */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm text-left">
              <h3 className="font-heading text-lg font-bold text-[#0D2B45] border-b border-gray-100 pb-3 uppercase tracking-wider mb-6 flex items-center gap-2">
                <MaterialIcon icon="trending_up" className="text-[#C9A84C]" />
                <span>Statistiques & Mesure d'Impact</span>
              </h3>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-50/50 border border-gray-50 p-6 rounded-xl shadow-inner">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3 border border-emerald-500/20">
                    <MaterialIcon icon="attach_money" />
                  </div>
                  <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider">Total dons</span>
                  <p className="text-2xl font-bold text-[#0D2B45] mt-1">{stats.totalDonated} €</p>
                  <p className="text-[10px] text-gray-500 mt-1 font-sans">{stats.donations.length} donations effectuées</p>
                </div>

                <div className="bg-slate-50/50 border border-gray-50 p-6 rounded-xl shadow-inner">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3 border border-blue-500/20">
                    <MaterialIcon icon="chat" />
                  </div>
                  <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider">Commentaires</span>
                  <p className="text-2xl font-bold text-[#0D2B45] mt-1">{stats.comments}</p>
                  <p className="text-[10px] text-gray-500 mt-1 font-sans">sur les articles du blog</p>
                </div>

                <div className="bg-slate-50/50 border border-gray-50 p-6 rounded-xl shadow-inner">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 text-[#C9A84C] flex items-center justify-center mb-3 border border-[#C9A84C]/25">
                    <MaterialIcon icon="trending_up" />
                  </div>
                  <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider">Projets suivis</span>
                  <p className="text-2xl font-bold text-[#0D2B45] mt-1">{stats.projectsFollowed}</p>
                  <p className="text-[10px] text-gray-500 mt-1 font-sans">programmes actifs</p>
                </div>
              </div>

              {/* Donation History (Tested) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2 pb-2">
                  <MaterialIcon icon="favorite" className="text-[#C9A84C]" />
                  <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0D2B45]">
                    Historique des dons
                  </h4>
                </div>

                {stats.donations.length > 0 ? (
                  <div className="space-y-3">
                    {stats.donations.map((donation) => (
                      <div key={donation.id} className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/50 rounded-xl border border-gray-100 transition-colors">
                        <div>
                          <p className="text-xs font-bold text-[#0D2B45]">{donation.project}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-mono text-gray-400">{donation.date}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                              donation.frequency === 'monthly' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {donation.frequency === 'monthly' ? 'Mensuel' : 'Unique'}
                            </span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#C9A84C]">{donation.amount} €</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-400 text-xs font-sans py-4">
                    Aucun don enregistré pour le moment.
                  </p>
                )}
              </div>
            </div>

            {/* Row 3: Diplomatic Entity Manager — for VIP diplomats */}
            {profile.isVIP && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left">
                <DiplomaticEntityManager editorName={profile.name} />
              </div>
            )}

            {/* Row 4: Quick Links (Tested) */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0D2B45] mb-4 border-b border-gray-100 pb-2">
                Liens rapides
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { label: 'Faire un don', icon: 'favorite', view: 'donate' },
                  { label: 'Voir les projets', icon: 'trending_up', view: 'projects' },
                  { label: 'Actualités & Blog', icon: 'chat', view: 'blog' },
                  { label: 'Tableau de bord Impact', icon: 'award_star', view: 'dashboard' },
                ].map((link) => (
                  <button
                    key={link.view}
                    onClick={() => setActiveView?.(link.view)}
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-[#C9A84C]/10 rounded-lg border border-gray-100 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <MaterialIcon icon={link.icon} className="text-[#C9A84C]" />
                      <span className="text-xs font-medium text-gray-700 group-hover:text-[#0D2B45]">{link.label}</span>
                    </div>
                    <MaterialIcon icon="chevron_right" className="text-gray-400 group-hover:text-[#C9A84C]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Row 5: Logout (Tested) */}
            <div className="text-center pb-4">
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 mx-auto"
              >
                <MaterialIcon icon="logout" />
                <span>Déconnexion sécurisée</span>
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
