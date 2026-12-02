import { useState, useRef } from 'react';
import MaterialIcon from '../icons/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Edit3, Save, X, Plus, Trash2, Camera } from 'lucide-react';

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function Dashboard() {
  const { profile, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [editing, setEditing] = useState(false);

  const [editName, setEditName] = useState(profile?.name || '');
  const [editTitle, setEditTitle] = useState(profile?.title || '');
  const [editAvatar, setEditAvatar] = useState(profile?.avatar || '');
  const [editCerts, setEditCerts] = useState<string[]>(profile?.certifications || []);
  const [editLogs, setEditLogs] = useState(profile?.logs || []);
  const [newCert, setNewCert] = useState('');
  const [newLogTitle, setNewLogTitle] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const today = new Date();
  const currentSession = formatDate(today);

  const userName = profile?.name || 'BAKAYOKO Alassane';
  const userTitle = profile?.title || 'Chief Engineering Officer';
  const memberId = profile?.memberId || 'MFA-88291';
  const avatarUrl = profile?.avatar;

  const activityLogs = editLogs.length > 0
    ? editLogs.map(log => ({
        date: log.date,
        activity: log.title,
        resource: log.ref,
        status: log.type === 'renewal' ? 'Processing' : 'Completed',
        statusClass: log.type === 'renewal' ? 'bg-[#ffe08f] text-[#241a00]' : 'bg-[#cce5ff] text-[#001e31]',
        id: log.id,
      }))
    : [];

  const handleSave = async () => {
    const { error } = await updateProfile({
      name: editName,
      title: editTitle,
      avatar: editAvatar || undefined,
      certifications: editCerts,
      logs: editLogs,
    });
    if (error) {
      addToast('error', 'Erreur', error);
    } else {
      addToast('success', 'Profil mis à jour', 'Vos modifications ont été enregistrées.');
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setEditName(profile?.name || '');
    setEditTitle(profile?.title || '');
    setEditAvatar(profile?.avatar || '');
    setEditCerts(profile?.certifications || []);
    setEditLogs(profile?.logs || []);
    setShowUrlInput(false);
    setPhotoUrlInput('');
    setEditing(false);
  };

  const addLogEntry = () => {
    if (!newLogTitle.trim()) return;
    setEditLogs(prev => [...prev, {
      id: `log-${Date.now()}`,
      title: newLogTitle.trim(),
      date: formatDate(today),
      ref: `MFA-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'update',
    }]);
    setNewLogTitle('');
  };

  const removeLogEntry = (id: string) => {
    setEditLogs(prev => prev.filter(l => l.id !== id));
  };

  const addCertification = () => {
    if (!newCert.trim()) return;
    setEditCerts(prev => [...prev, newCert.trim()]);
    setNewCert('');
  };

  const removeCertification = (index: number) => {
    setEditCerts(prev => prev.filter((_, i) => i !== index));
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

  return (
    <div className="min-h-full bg-[#f9f9f9]">
      <main className="max-w-[1200px] mx-auto px-4 md:px-16 py-12">
        {/* Welcome Header */}
        <section className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-[32px] md:text-[40px] font-bold text-[#0D2B45] leading-tight mb-2">
              Welcome back, {userName}
            </h1>
            <p className="text-[#43474d] text-lg">
              Review your maritime standing and upcoming professional obligations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-3 bg-[#f3f3f3] p-4 rounded-xl border border-[#c3c6ce]/30 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#A68936]/10 flex items-center justify-center text-[#A68936]">
                <MaterialIcon icon="calendar_today" className="text-2xl !font-[700]" style={{ fontVariationSettings: "'FILL' 1" }} />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-[#43474d] uppercase tracking-wider">Current Session</p>
                <p className="text-xl font-semibold text-[#0D2B45]">{currentSession}</p>
              </div>
            </div>
            {!editing ? (
              <button
                onClick={() => {
                  setEditName(profile?.name || '');
                  setEditTitle(profile?.title || '');
                  setEditAvatar(profile?.avatar || '');
                  setEditCerts(profile?.certifications || []);
                  setEditLogs(profile?.logs || []);
                  setShowUrlInput(false);
                  setPhotoUrlInput('');
                  setEditing(true);
                }}
                className="px-4 py-4 bg-[#0D2B45] text-[#C9A84C] rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer shrink-0"
              >
                <Edit3 className="w-4 h-4" />
                <span>Modifier</span>
              </button>
            ) : (
              <div className="flex gap-2 shrink-0">
                <button onClick={handleSave} className="px-4 py-4 bg-[#C9A84C] text-[#0D2B45] rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#E8D5A3] transition-all cursor-pointer">
                  <Save className="w-4 h-4" />
                  <span>Enregistrer</span>
                </button>
                <button onClick={handleCancel} className="px-4 py-4 bg-gray-100 text-gray-500 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-gray-200 transition-all cursor-pointer">
                  <X className="w-4 h-4" />
                  <span>Annuler</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-12 gap-6">
          {/* ─── Left Column: Profile Card + Quick Actions ─── */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            {/* Profile Card */}
            <div className="member-card-gradient rounded-xl p-8 text-white relative overflow-hidden shadow-lg">
              <div className="absolute top-0 right-0 p-4">
                <span className="bg-[#A68936] text-white text-[12px] font-semibold px-3 py-1 rounded-full uppercase tracking-tighter border border-[#E8D5A3]/30">
                  Premium Member
                </span>
              </div>
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-32 h-32 rounded-full border-4 border-[#A68936]/50 overflow-hidden mb-3 bg-[#061A2A] relative group">
                  {(editing ? editAvatar : avatarUrl) ? (
                    <img src={editing ? editAvatar : (avatarUrl || '')} alt={userName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-[#E8D5A3]">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {editing && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => fileInputRef.current?.click()} className="text-white cursor-pointer" title="Changer la photo">
                        <Camera className="w-6 h-6" />
                      </button>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/png,image/jpeg,image/webp" className="hidden" />
                {editing && (
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                    <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-mono uppercase tracking-wider text-[#C9A84C] hover:text-white transition-colors border border-[#C9A84C]/30 px-3 py-1 rounded cursor-pointer">
                      {editAvatar ? 'Changer' : 'Ajouter'} photo
                    </button>
                    <button onClick={() => setShowUrlInput(!showUrlInput)} className="text-[10px] font-mono uppercase tracking-wider text-gray-400 hover:text-white transition-colors cursor-pointer">
                      URL
                    </button>
                    {editAvatar && (
                      <button onClick={removePhoto} className="text-[10px] font-mono uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors cursor-pointer">
                        Supprimer
                      </button>
                    )}
                  </div>
                )}
                {editing && showUrlInput && (
                  <div className="mb-3 flex gap-2 w-full">
                    <input value={photoUrlInput} onChange={e => setPhotoUrlInput(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                      className="flex-1 bg-[#1A4A6B] text-white border border-[#C9A84C]/30 rounded-lg py-1.5 px-2.5 text-[10px] outline-none placeholder-gray-500"
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyPhotoUrl(); } }} />
                    <button onClick={applyPhotoUrl} className="px-2 py-1 bg-[#C9A84C] text-[#0D2B45] rounded text-[10px] font-bold font-mono uppercase cursor-pointer">OK</button>
                  </div>
                )}
                {editing ? (
                  <div className="w-full space-y-3 mb-4">
                    <input value={editName} onChange={e => setEditName(e.target.value)}
                      className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/30 rounded-lg py-2 px-3 text-sm text-center outline-none focus:border-[#C9A84C] placeholder-gray-400"
                      placeholder="Nom complet" />
                    <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/30 rounded-lg py-2 px-3 text-xs text-center outline-none focus:border-[#C9A84C] placeholder-gray-400"
                      placeholder="Titre / Rôle" />
                  </div>
                ) : (
                  <>
                    <h2 className="font-serif text-2xl font-semibold text-[#E8D5A3] mb-1">{userName}</h2>
                    <p className="text-base text-[#7893b2] mb-6 opacity-90">{userTitle} | Reg. #{memberId}</p>
                  </>
                )}
                <div className="w-full grid grid-cols-2 gap-4 border-t border-[#7893b2]/20 pt-6">
                  <div className="text-left">
                    <p className="text-[12px] font-semibold text-[#E8D5A3]/60 uppercase">Joined</p>
                    <p className="text-base">Jan 2018</p>
                  </div>
                  <div className="text-left">
                    <p className="text-[12px] font-semibold text-[#E8D5A3]/60 uppercase">Region</p>
                    <p className="text-base">West Africa</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-[#0D2B45] mb-4 flex items-center gap-2">
                <MaterialIcon icon="bolt" className="text-[#A68936]" />
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <button className="flex items-center justify-between w-full p-4 bg-[#0D2B45] text-white rounded-lg hover:bg-[#1A4A6B] transition-all group cursor-pointer">
                  <span className="flex items-center gap-3 text-[14px] font-semibold tracking-wider">
                    <MaterialIcon icon="badge" />
                    Download ID Card
                  </span>
                  <MaterialIcon icon="download" className="text-[#E8D5A3] group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="flex items-center justify-between w-full p-4 bg-[#A68936] text-white rounded-lg hover:opacity-90 transition-all group cursor-pointer">
                  <span className="flex items-center gap-3 text-[14px] font-semibold tracking-wider">
                    <MaterialIcon icon="refresh" />
                    Renew Membership
                  </span>
                  <MaterialIcon icon="arrow_forward" className="text-white group-hover:rotate-180 transition-transform duration-500" />
                </button>
                <button className="flex items-center justify-between w-full p-4 border border-[#c3c6ce] text-[#0D2B45] rounded-lg hover:bg-[#f3f3f3] transition-all cursor-pointer">
                  <span className="flex items-center gap-3 text-[14px] font-semibold tracking-wider">
                    <MaterialIcon icon="history_edu" />
                    Request Transcript
                  </span>
                  <MaterialIcon icon="open_in_new" />
                </button>
              </div>
            </div>
          </div>

          {/* ─── Right Column: Stats + Activity + Event ─── */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-[#c3c6ce]/30 p-6 rounded-xl shadow-sm hover:border-[#A68936]/50 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <MaterialIcon icon="verified" className="text-[#A68936] text-3xl" />
                  <h4 className="text-[14px] font-semibold text-[#43474d] uppercase tracking-wide">Status</h4>
                </div>
                <p className="text-[28px] font-semibold text-[#0D2B45]">Verified</p>
                <p className="text-[12px] font-semibold text-[#755b00] mt-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#755b00]"></span>
                  Active until {profile?.validUntil || 'Dec 2025'}
                </p>
              </div>
              <div className="bg-white border border-[#c3c6ce]/30 p-6 rounded-xl shadow-sm hover:border-[#A68936]/50 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <MaterialIcon icon="workspace_premium" className="text-[#A68936] text-3xl" />
                  <h4 className="text-[14px] font-semibold text-[#43474d] uppercase tracking-wide">Certifications</h4>
                </div>
                <p className="text-[28px] font-semibold text-[#0D2B45]">{editCerts.length || 3} Active</p>
                <p className="text-[12px] font-semibold text-[#43474d] mt-2">1 Pending review</p>
              </div>
              <div className="bg-white border border-[#c3c6ce]/30 p-6 rounded-xl shadow-sm hover:border-[#A68936]/50 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <MaterialIcon icon="event_upcoming" className="text-[#A68936] text-3xl" />
                  <h4 className="text-[14px] font-semibold text-[#43474d] uppercase tracking-wide">Upcoming</h4>
                </div>
                <p className="text-[28px] font-semibold text-[#0D2B45]">2 Events</p>
                <p className="text-[12px] font-semibold text-[#43474d] mt-2">Next: Maritime Summit Q4</p>
              </div>
            </div>

            {/* Certifications Editor */}
            {editing && (
              <div className="bg-white border border-[#c3c6ce]/30 rounded-xl p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-[#0D2B45] mb-4 flex items-center gap-2">
                  <MaterialIcon icon="workspace_premium" className="text-[#A68936]" />
                  Certifications
                </h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {editCerts.map((cert, i) => (
                    <span key={i} className="bg-[#E8D5A3]/20 text-[#A68936] px-3 py-1 rounded text-[12px] font-semibold border border-[#A68936]/20 flex items-center gap-1.5">
                      {cert}
                      <button onClick={() => removeCertification(i)} className="text-red-500 hover:text-red-700 cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newCert} onChange={e => setNewCert(e.target.value)}
                    placeholder="Nouvelle certification..."
                    className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCertification(); } }} />
                  <button onClick={addCertification} className="px-3 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Member Activity Log */}
            <div className="bg-white border border-[#c3c6ce]/30 rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-[#c3c6ce]/30 flex items-center justify-between bg-[#f3f3f3]/30">
                <h3 className="text-xl font-semibold text-[#0D2B45]">Member Activity Log</h3>
                {!editing && (
                  <button className="text-[#A68936] text-[14px] font-semibold hover:underline cursor-pointer">View All Records</button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#f3f3f3]/50 text-[#43474d] border-b border-[#c3c6ce]/30">
                    <tr>
                      <th className="px-6 py-4 text-[12px] font-semibold uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-[12px] font-semibold uppercase tracking-wider">Activity</th>
                      <th className="px-6 py-4 text-[12px] font-semibold uppercase tracking-wider">Resource</th>
                      <th className="px-6 py-4 text-[12px] font-semibold uppercase tracking-wider text-right">Status</th>
                      {editing && <th className="px-6 py-4 text-[12px] font-semibold uppercase tracking-wider text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c3c6ce]/10">
                    {activityLogs.map((log, i) => (
                      <tr key={log.id || i} className="zebra-stripe hover:bg-[rgba(166,137,54,0.08)] transition-colors duration-200">
                        <td className="px-6 py-4 text-[14px] font-semibold text-[#43474d]">{log.date}</td>
                        <td className="px-6 py-4 text-base text-[#0D2B45] font-medium">{log.activity}</td>
                        <td className="px-6 py-4 text-[12px] font-semibold text-[#43474d]">{log.resource}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`${log.statusClass} px-3 py-1 rounded-full text-[12px] font-semibold`}>{log.status}</span>
                        </td>
                        {editing && (
                          <td className="px-6 py-4 text-right">
                            <button onClick={() => removeLogEntry(log.id)} className="text-red-400 hover:text-red-600 transition-colors cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {editing && (
                <div className="p-4 border-t border-[#c3c6ce]/30 bg-[#f3f3f3]/30 flex gap-2">
                  <input value={newLogTitle} onChange={e => setNewLogTitle(e.target.value)}
                    placeholder="Nouvelle entrée d'activité..."
                    className="flex-1 bg-white border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLogEntry(); } }} />
                  <button onClick={addLogEntry} className="px-3 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter</span>
                  </button>
                </div>
              )}
            </div>

            {/* Event Highlight Banner */}
            <div className="relative rounded-xl overflow-hidden h-48 flex items-center px-10 group cursor-pointer shadow-md">
              <div className="absolute inset-0 bg-[#0D2B45]">
                <div className="w-full h-full opacity-30 group-hover:scale-105 transition-transform duration-700 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1566400788774-4f9731dc7b94?w=1200&q=80)' }} />
              </div>
              <div className="relative z-10">
                <h3 className="font-serif text-2xl font-semibold text-[#E8D5A3]">Annual Marine Leadership Summit</h3>
                <p className="text-white/80 text-lg max-w-lg mt-2">Durban, South Africa • Nov 12-14, 2024</p>
                <div className="mt-4 inline-flex items-center gap-2 text-[#A68936] text-[14px] font-semibold">
                  Confirm Attendance <MaterialIcon icon="chevron_right" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
