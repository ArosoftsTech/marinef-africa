import { useState, useRef } from 'react';
import MaterialIcon from '../icons/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Edit3, Save, X, Plus, Trash2, Camera } from 'lucide-react';

export default function Directory() {
  const { profile, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [editing, setEditing] = useState(false);

  const [editName, setEditName] = useState(profile?.name || '');
  const [editTitle, setEditTitle] = useState(profile?.title || '');
  const [editMemberId, setEditMemberId] = useState(profile?.memberId || '');
  const [editValidUntil, setEditValidUntil] = useState(profile?.validUntil || '');
  const [editNationality, setEditNationality] = useState(profile?.nationality || '');
  const [editRegistry, setEditRegistry] = useState(profile?.registryReference || '');
  const [editPersonalPhone, setEditPersonalPhone] = useState(profile?.personalPhone || '');
  const [editAddress, setEditAddress] = useState(profile?.address || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');

  const [editCompetencies, setEditCompetencies] = useState<string[]>(profile?.competencies || []);
  const [editCerts, setEditCerts] = useState<string[]>(profile?.certifications || []);
  const [editLogs, setEditLogs] = useState(profile?.logs || []);

  const [editAvatar, setEditAvatar] = useState(profile?.avatar || '');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newComp, setNewComp] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newLogTitle, setNewLogTitle] = useState('');

  const userName = profile?.name || 'BAKAYOKO Alassane';
  const userTitle = profile?.title || "Chargé de relation extérieur & Conseiller";
  const memberId = profile?.memberId || 'AF 0167 0225';
  const validUntil = profile?.validUntil || '31 / 12 / 2031';
  const nationality = profile?.nationality || 'Ivoirienne';
  const registryReference = profile?.registryReference || 'CONG 4808GP-2022';
  const personalPhone = profile?.personalPhone || '+33 6 41 85 40 95';
  const address = profile?.address || "Cocody – Angré les oscars, Abidjan, Côte d'Ivoire";
  const isVIP = profile?.isVIP ?? true;
  const competencies = profile?.competencies || [];
  const certificationsList = profile?.certifications || [];
  const primaryPhone = profile?.phone || '+225 07 10 02 0800';

  const handleSave = async () => {
    const { error } = await updateProfile({
      name: editName,
      title: editTitle,
      avatar: editAvatar || undefined,
      memberId: editMemberId,
      validUntil: editValidUntil,
      nationality: editNationality,
      registryReference: editRegistry,
      personalPhone: editPersonalPhone,
      address: editAddress,
      phone: editPhone,
      competencies: editCompetencies,
      certifications: editCerts,
      logs: editLogs,
    });
    if (error) {
      addToast('error', 'Erreur', error);
    } else {
      addToast('success', 'Profil mis à jour', 'Vos informations ont été enregistrées.');
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setEditName(profile?.name || '');
    setEditTitle(profile?.title || '');
    setEditMemberId(profile?.memberId || '');
    setEditValidUntil(profile?.validUntil || '');
    setEditNationality(profile?.nationality || '');
    setEditRegistry(profile?.registryReference || '');
    setEditPersonalPhone(profile?.personalPhone || '');
    setEditAddress(profile?.address || '');
    setEditPhone(profile?.phone || '');
    setEditAvatar(profile?.avatar || '');
    setEditCompetencies(profile?.competencies || []);
    setEditCerts(profile?.certifications || []);
    setEditLogs(profile?.logs || []);
    setShowUrlInput(false);
    setPhotoUrlInput('');
    setEditing(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      addToast('error', 'Fichier trop volumineux', 'La photo doit faire moins de 2 Mo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setEditAvatar(dataUrl);
      setShowUrlInput(false);
    };
    reader.readAsDataURL(file);
  };

  const applyPhotoUrl = () => {
    if (photoUrlInput.trim()) {
      setEditAvatar(photoUrlInput.trim());
      setShowUrlInput(false);
      setPhotoUrlInput('');
    }
  };

  const removePhoto = () => {
    setEditAvatar('');
    setShowUrlInput(false);
  };

  const addLogEntry = () => {
    if (!newLogTitle.trim()) return;
    setEditLogs(prev => [...prev, {
      id: `log-${Date.now()}`,
      title: newLogTitle.trim(),
      date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
      ref: `MFA-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'update',
    }]);
    setNewLogTitle('');
  };

  return (
    <div className="min-h-full bg-[#f9f9f9]">
      <main className="pt-12 pb-24 max-w-[1200px] mx-auto px-4 md:px-16 min-h-full">
        {/* Breadcrumbs + Edit Button */}
        <nav className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-[#43474d] text-[12px] font-semibold">
            <span className="hover:text-[#00162a] transition-colors cursor-pointer">Directory</span>
            <MaterialIcon icon="chevron_right" className="text-[14px]" />
            <span className="text-[#00162a] font-bold">Member Profile</span>
          </div>
          {!editing ? (
            <button onClick={() => {
              setEditName(profile?.name || '');
              setEditTitle(profile?.title || '');
              setEditMemberId(profile?.memberId || '');
              setEditValidUntil(profile?.validUntil || '');
              setEditNationality(profile?.nationality || '');
              setEditRegistry(profile?.registryReference || '');
              setEditPersonalPhone(profile?.personalPhone || '');
              setEditAddress(profile?.address || '');
              setEditPhone(profile?.phone || '');
              setEditAvatar(profile?.avatar || '');
              setEditCompetencies(profile?.competencies || []);
              setEditCerts(profile?.certifications || []);
              setEditLogs(profile?.logs || []);
              setShowUrlInput(false);
              setPhotoUrlInput('');
              setEditing(true);
            }} className="px-4 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer">
              <Edit3 className="w-3.5 h-3.5" />
              <span>Modifier</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleSave} className="px-4 py-2 bg-[#C9A84C] text-[#0D2B45] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#E8D5A3] transition-all cursor-pointer">
                <Save className="w-3.5 h-3.5" />
                <span>Enregistrer</span>
              </button>
              <button onClick={handleCancel} className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-gray-200 transition-all cursor-pointer">
                <X className="w-3.5 h-3.5" />
                <span>Annuler</span>
              </button>
            </div>
          )}
        </nav>

        <div className="grid grid-cols-12 gap-6">
          {/* ─── Left Column: Primary Identity ─── */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            {/* Profile Photo Card */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-lg overflow-hidden soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
              <div className="relative h-96 bg-[#0D2B45] group">
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/png,image/jpeg,image/webp" className="hidden" />
                <div className="w-full h-full flex items-center justify-center">
                  {(editing ? editAvatar : profile?.avatar) ? (
                    <img src={editing ? editAvatar : (profile?.avatar || '')} alt={userName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-8xl font-bold text-[#E8D5A3]/40">
                      {userName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {editing && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex flex-col items-center gap-3">
                      <button onClick={() => fileInputRef.current?.click()} className="text-white flex flex-col items-center gap-1 cursor-pointer">
                        <Camera className="w-8 h-8" />
                        <span className="text-xs font-mono uppercase tracking-wider">{editAvatar ? 'Changer' : 'Ajouter'} photo</span>
                      </button>
                      <button onClick={() => setShowUrlInput(!showUrlInput)} className="text-gray-300 text-[10px] font-mono uppercase tracking-wider hover:text-white transition-colors cursor-pointer">
                        Coller une URL
                      </button>
                      {editAvatar && (
                        <button onClick={removePhoto} className="text-red-400 text-[10px] font-mono uppercase tracking-wider hover:text-red-300 transition-colors cursor-pointer">
                          Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {editing && showUrlInput && (
                  <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                    <input value={photoUrlInput} onChange={e => setPhotoUrlInput(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 bg-[#1A4A6B]/90 text-white border border-[#C9A84C]/30 rounded-lg py-1.5 px-2.5 text-[10px] outline-none placeholder-gray-400"
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPhotoUrl(); } }} />
                    <button onClick={applyPhotoUrl} className="px-3 py-1.5 bg-[#C9A84C] text-[#0D2B45] rounded-lg text-[10px] font-bold font-mono uppercase cursor-pointer">OK</button>
                  </div>
                )}
                {isVIP && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-[#A68936] text-white text-[14px] font-semibold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <MaterialIcon icon="star" className="text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }} />
                      VIP MEMBER
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6 text-center lg:text-left">
                {editing ? (
                  <div className="space-y-3 mb-4">
                    <input value={editName} onChange={e => setEditName(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-lg font-bold text-[#00162a] outline-none focus:border-[#C9A84C]"
                      placeholder="Nom complet" />
                    <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-sm text-[#A68936] outline-none focus:border-[#C9A84C]"
                      placeholder="Titre / Rôle" />
                  </div>
                ) : (
                  <>
                    <h1 className="font-serif text-[32px] md:text-[40px] font-bold text-[#00162a] mb-1 leading-tight">{userName}</h1>
                    <p className="text-xl font-semibold text-[#A68936] mb-6">{userTitle}</p>
                  </>
                )}
                <div className="space-y-3">
                  <button className="w-full bg-[#00162a] text-white text-[14px] font-semibold py-3 rounded-lg border-b-2 border-[#A68936] hover:bg-[#00162a]/90 transition-all flex items-center justify-center gap-2 cursor-pointer">
                    <MaterialIcon icon="download" />
                    Download Digital ID
                  </button>
                  <button className="w-full bg-white text-[#00162a] border border-[#00162a]/20 text-[14px] font-semibold py-3 rounded-lg hover:bg-[#f3f3f3] transition-all flex items-center justify-center gap-2 cursor-pointer">
                    <MaterialIcon icon="mail" />
                    Send Official Message
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
              <h3 className="text-xl font-semibold text-[#00162a] mb-4 border-b border-[#c3c6ce]/20 pb-2">Institutional Contact</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <MaterialIcon icon="call" className="text-[#A68936]" />
                  <div className="flex-1">
                    <p className="text-[12px] font-semibold text-[#43474d]">Primary Contact</p>
                    {editing ? (
                      <input value={editPhone} onChange={e => setEditPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-lg py-1.5 px-2 text-sm font-bold text-[#00162a] outline-none focus:border-[#C9A84C]" />
                    ) : (
                      <p className="text-base font-bold text-[#00162a]">{primaryPhone}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-4">
                  <MaterialIcon icon="phone_iphone" className="text-[#A68936]" />
                  <div className="flex-1">
                    <p className="text-[12px] font-semibold text-[#43474d]">Personal Contact</p>
                    {editing ? (
                      <input value={editPersonalPhone} onChange={e => setEditPersonalPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-lg py-1.5 px-2 text-sm font-bold text-[#00162a] outline-none focus:border-[#C9A84C]" />
                    ) : (
                      <p className="text-base font-bold text-[#00162a]">{personalPhone}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-4">
                  <MaterialIcon icon="location_on" className="text-[#A68936]" />
                  <div className="flex-1">
                    <p className="text-[12px] font-semibold text-[#43474d]">Official Address</p>
                    {editing ? (
                      <textarea value={editAddress} onChange={e => setEditAddress(e.target.value)}
                        rows={2}
                        className="w-full bg-slate-50 border border-gray-200 rounded-lg py-1.5 px-2 text-sm text-[#00162a] outline-none focus:border-[#C9A84C] resize-none" />
                    ) : (
                      <p className="text-base text-[#00162a] leading-relaxed">{address}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Right Column: Credentials & Grid Details ─── */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            {/* Credentials Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Membership Status Card */}
              <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow flex items-center justify-between hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <div>
                  <p className="text-[12px] font-semibold text-[#43474d] uppercase tracking-wider mb-1">Membership Status</p>
                  <p className="text-[28px] font-semibold text-[#00162a]">VERIFIED</p>
                </div>
                <div className="bg-[#E8D5A3]/20 p-3 rounded-full">
                  <MaterialIcon icon="verified_user" className="text-[#A68936] text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }} />
                </div>
              </div>

              {/* Member ID Card */}
              <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <p className="text-[12px] font-semibold text-[#43474d] uppercase tracking-wider mb-1">Unique Member ID</p>
                {editing ? (
                  <input value={editMemberId} onChange={e => setEditMemberId(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-[24px] font-semibold text-[#00162a] tracking-widest outline-none focus:border-[#C9A84C]" />
                ) : (
                  <p className="text-[28px] font-semibold text-[#00162a] tracking-widest">{memberId}</p>
                )}
              </div>

              {/* Expiry Card */}
              <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <p className="text-[12px] font-semibold text-[#43474d] uppercase tracking-wider mb-1">Valid Until</p>
                <div className="flex items-center gap-2">
                  <MaterialIcon icon="event_available" className="text-[#A68936]" />
                  {editing ? (
                    <input value={editValidUntil} onChange={e => setEditValidUntil(e.target.value)}
                      className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-lg font-bold text-[#00162a] outline-none focus:border-[#C9A84C]" />
                  ) : (
                    <p className="text-xl font-bold text-[#00162a]">{validUntil}</p>
                  )}
                </div>
              </div>

              {/* Nationality Card */}
              <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <p className="text-[12px] font-semibold text-[#43474d] uppercase tracking-wider mb-1">Nationality</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-5 bg-gradient-to-r from-orange-500 via-white to-green-500 rounded-sm shadow-sm"></div>
                  {editing ? (
                    <input value={editNationality} onChange={e => setEditNationality(e.target.value)}
                      className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-lg font-bold text-[#00162a] outline-none focus:border-[#C9A84C]" />
                  ) : (
                    <p className="text-xl font-bold text-[#00162a]">{nationality}</p>
                  )}
                </div>
              </div>

              {/* Registry Reference Card - Span Full */}
              <div className="md:col-span-2 bg-[#0D2B45] text-white border border-[#00162a]/20 rounded-lg p-6 soft-ambient-shadow flex flex-col md:flex-row md:items-center justify-between gap-4 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <div className="flex-1">
                  <p className="text-[12px] font-semibold text-[#E8D5A3]/70 uppercase tracking-wider mb-1">Official Registry Reference</p>
                  {editing ? (
                    <input value={editRegistry} onChange={e => setEditRegistry(e.target.value)}
                      className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/30 rounded-lg py-2 px-3 text-[24px] font-semibold font-serif outline-none focus:border-[#C9A84C]" />
                  ) : (
                    <p className="text-[28px] font-semibold text-white font-serif">{registryReference}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[#E8D5A3]">
                  <MaterialIcon icon="gavel" />
                  <span className="text-[14px] font-semibold">Verified Institutional Record</span>
                </div>
              </div>
            </div>

            {/* Biography / Roles */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-8 soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
              <h3 className="text-[28px] font-semibold text-[#00162a] mb-6">Professional Profile</h3>
              <div className="text-[#43474d] text-lg leading-relaxed space-y-4">
                <p>
                  M. {editName || userName} serves as a pivotal bridge between the Marine Foundation Afrique and international maritime stakeholders. In his dual capacity as External Relations Manager and Counselor, he oversees strategic partnerships and institutional advocacy across the West African sub-region.
                </p>
                <p>
                  With a verified registry status of {editRegistry || registryReference}, M. Bakayoko exemplifies the Foundation's commitment to maritime excellence and professional integrity. His role is instrumental in facilitating high-level dialogues that shape the future of African maritime governance and economic stability.
                </p>
              </div>
              <div className="mt-8 pt-8 border-t border-[#c3c6ce]/20 grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-[14px] font-semibold text-[#00162a] uppercase mb-3 tracking-widest">Core Competencies</h4>
                  <ul className="space-y-2">
                    {(editing ? editCompetencies : competencies).map((comp, i) => (
                      <li key={i} className="flex items-center gap-2 group">
                        <span className="w-1.5 h-1.5 bg-[#A68936] rounded-full shrink-0"></span>
                        <span className="text-base flex-1">{comp}</span>
                        {editing && (
                          <button onClick={() => setEditCompetencies(prev => prev.filter((_, idx) => idx !== i))}
                            className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  {editing && (
                    <div className="flex gap-2 mt-3">
                      <input value={newComp} onChange={e => setNewComp(e.target.value)}
                        placeholder="Nouvelle compétence..."
                        className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:border-[#C9A84C]"
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newComp.trim()) { setEditCompetencies(prev => [...prev, newComp.trim()]); setNewComp(''); } } }} />
                      <button onClick={() => { if (newComp.trim()) { setEditCompetencies(prev => [...prev, newComp.trim()]); setNewComp(''); } }}
                        className="px-2.5 py-1.5 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-[14px] font-semibold text-[#00162a] uppercase mb-3 tracking-widest">Certifications</h4>
                  <div className="flex flex-wrap gap-2">
                    {(editing ? editCerts : certificationsList).map((cert, i) => (
                      <span key={i} className="bg-[#E8D5A3]/20 text-[#A68936] px-3 py-1 rounded text-[12px] font-semibold border border-[#A68936]/20 flex items-center gap-1.5 group">
                        {cert}
                        {editing && (
                          <button onClick={() => setEditCerts(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600 cursor-pointer">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  {editing && (
                    <div className="flex gap-2 mt-3">
                      <input value={newCert} onChange={e => setNewCert(e.target.value)}
                        placeholder="Nouvelle certification..."
                        className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:border-[#C9A84C]"
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newCert.trim()) { setEditCerts(prev => [...prev, newCert.trim()]); setNewCert(''); } } }} />
                      <button onClick={() => { if (newCert.trim()) { setEditCerts(prev => [...prev, newCert.trim()]); setNewCert(''); } }}
                        className="px-2.5 py-1.5 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Activity / History */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-lg p-6 soft-ambient-shadow hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-[#00162a]">Member Activity Log</h3>
                <span className="text-[#43474d] text-[12px] font-semibold italic">Latest update: June 2024</span>
              </div>
              <div className="space-y-4">
                {(editing ? editLogs : profile?.logs && profile.logs.length > 0 ? profile.logs : [
                  { title: 'Membership Renewal Completed', date: 'Dec 15, 2023', ref: 'System Reference # MFA-092-23', type: 'renewal', id: 'log-default-1' },
                  { title: 'Registry Reference Update', date: 'Nov 22, 2022', ref: 'CONG 4808GP-2022 Verified', type: 'update', id: 'log-default-2' },
                ]).map((log, i) => (
                  <div key={log.id || i} className={`flex items-start gap-4 p-4 rounded ${i === 0 ? 'bg-[#f3f3f3] border-l-4 border-[#A68936]' : 'hover:bg-[#f3f3f3] transition-colors'}`}>
                    <MaterialIcon icon={log.type === 'renewal' ? 'history_edu' : 'verified'} className="text-[#00162a] mt-1" />
                    <div className="flex-1">
                      <p className="text-[14px] font-semibold text-[#00162a]">{log.title}</p>
                      <p className="text-[12px] font-semibold text-[#43474d]">{log.date} • {log.ref}</p>
                    </div>
                    {editing && (
                      <button onClick={() => setEditLogs(prev => prev.filter(l => l.id !== log.id))}
                        className="text-red-400 hover:text-red-600 transition-colors cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {editing && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-[#c3c6ce]/20">
                  <input value={newLogTitle} onChange={e => setNewLogTitle(e.target.value)}
                    placeholder="Nouvelle entrée d'activité..."
                    className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLogEntry(); } }} />
                  <button onClick={addLogEntry} className="px-3 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
