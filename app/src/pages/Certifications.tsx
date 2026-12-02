import { useState } from 'react';
import MaterialIcon from '../icons/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Edit3, Save, X, Plus, Trash2 } from 'lucide-react';

const defaultRegistryLogs = [
  { event: 'Credential Issued', icon: 'shield_lock', iconClass: 'text-[#A68936]', date: 'Oct 12, 2023', authority: 'MFA REGIONAL OFFICE', hash: '0x88ea...4d31' },
  { event: 'Annual Validation', icon: 'sync', iconClass: 'text-[#00162a]', date: 'Jan 05, 2024', authority: 'MBD JAPON HQ', hash: '0x12c4...e92a' },
  { event: 'Specialty Endorsement', icon: 'verified_user', iconClass: 'text-[#A68936]', date: 'Feb 14, 2024', authority: 'IMO COOPERATIVE', hash: '0xbc51...921f' },
];

export default function Certifications() {
  const { profile, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [editCerts, setEditCerts] = useState(profile?.certifications || []);
  const [editValidUntil, setEditValidUntil] = useState(profile?.validUntil || 'DEC 2026');
  const [editLogs, setEditLogs] = useState(profile?.logs || []);
  const [registryLogs, setRegistryLogs] = useState(defaultRegistryLogs);
  const [newCert, setNewCert] = useState('');
  const [newRegistryEvent, setNewRegistryEvent] = useState('');

  const handleSave = async () => {
    const { error } = await updateProfile({
      certifications: editCerts,
      validUntil: editValidUntil,
      logs: editLogs,
    });
    if (error) {
      addToast('error', 'Erreur', error);
    } else {
      addToast('success', 'Certifications mises à jour', 'Vos certifications ont été enregistrées.');
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setEditCerts(profile?.certifications || []);
    setEditValidUntil(profile?.validUntil || 'DEC 2026');
    setEditLogs(profile?.logs || []);
    setEditing(false);
  };

  const addRegistryLog = () => {
    if (!newRegistryEvent.trim()) return;
    setRegistryLogs(prev => [...prev, {
      event: newRegistryEvent.trim(),
      icon: 'verified_user',
      iconClass: 'text-[#A68936]',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      authority: 'MEMBER PORTAL',
      hash: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    }]);
    setNewRegistryEvent('');
  };

  const displayCerts = editing ? editCerts : (profile?.certifications?.length ? profile.certifications : ['Senior Maritime Diplomat', 'Maritime Auditor Certification', 'Policy Consultant']);

  return (
    <div>
      {/* Hero */}
      <section className="py-12 max-w-[1200px] mx-auto px-4 md:px-16">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-[32px] md:text-[40px] font-bold text-[#00162a] mb-4">
              Professional Certifications
            </h1>
            <p className="text-lg text-[#43474d] max-w-2xl">
              Manage your credentials and track your progress through the Marine Foundation's professional development pathways.
            </p>
          </div>
          {!editing ? (
            <button onClick={() => {
              setEditCerts(profile?.certifications || []);
              setEditValidUntil(profile?.validUntil || 'DEC 2026');
              setEditLogs(profile?.logs || []);
              setEditing(true);
            }} className="px-4 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer shrink-0">
              <Edit3 className="w-3.5 h-3.5" />
              <span>Modifier</span>
            </button>
          ) : (
            <div className="flex gap-2 shrink-0">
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
        </div>
      </section>

      {/* Bento Grid */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-6 mb-16">
        {/* Active Certification Card */}
        <div className="md:col-span-8 rounded-xl p-8 text-white relative overflow-hidden group shadow-lg" style={{ background: 'linear-gradient(135deg, #0d2b45 0%, #1a4a6b 100%)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 opacity-10 translate-x-10 -translate-y-10">
            <MaterialIcon icon="verified_user" className="!text-[200px]" />
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <span className="bg-[#A68936] text-[#061A2A] text-[14px] font-semibold px-3 py-1 rounded-full flex items-center gap-2">
                <MaterialIcon icon="verified" className="text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }} />
                VERIFIED
              </span>
              <div className="text-right">
                <p className="text-[12px] opacity-70 font-semibold">VALID UNTIL</p>
                {editing ? (
                  <input value={editValidUntil} onChange={e => setEditValidUntil(e.target.value)}
                    className="bg-[#1A4A6B] text-[#E8D5A3] border border-[#C9A84C]/30 rounded-lg py-1 px-2 text-sm font-semibold text-right outline-none focus:border-[#C9A84C] w-28" />
                ) : (
                  <p className="text-xl font-semibold text-[#E8D5A3]">{editValidUntil}</p>
                )}
              </div>
            </div>
            <h2 className="text-[28px] font-semibold mb-2">Senior Maritime Diplomat</h2>
            <p className="text-base opacity-80 mb-8 max-w-md">
              Institutional Level V - Specialist in International Maritime Law and African Port Governance.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-[#A68936] hover:bg-[#E8D5A3] text-[#061A2A] text-[14px] font-semibold px-6 py-3 flex items-center gap-2 transition-all group-hover:scale-105">
                <MaterialIcon icon="download" />
                DOWNLOAD CERTIFICATE (PDF)
              </button>
              <button className="border border-white/30 hover:bg-white/10 text-white text-[14px] font-semibold px-6 py-3 transition-all">
                VIEW TRANSCRIPT
              </button>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="md:col-span-4 bg-white border border-[#c3c6ce] p-8 rounded-xl flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xl font-semibold text-[#00162a] mb-6">Certification Portfolio</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#d0e4ff] flex items-center justify-center">
                    <MaterialIcon icon="school" className="text-[#00162a]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold">Total Credits</p>
                    <p className="text-base text-[#43474d]">Current Semester</p>
                  </div>
                </div>
                <p className="text-xl font-semibold text-[#00162a]">142</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#fed977] flex items-center justify-center">
                    <MaterialIcon icon="pending_actions" className="text-[#785d00]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold">Active Modules</p>
                    <p className="text-base text-[#43474d]">In-progress learning</p>
                  </div>
                </div>
                <p className="text-xl font-semibold text-[#00162a]">03</p>
              </div>
            </div>
          </div>
          <button className="w-full mt-8 border-2 border-[#00162a] text-[#00162a] text-[14px] font-semibold py-3 hover:bg-[#00162a] hover:text-white transition-colors">
            EXPLORE PATHWAYS
          </button>
        </div>

        {/* Certification list cards */}
        {displayCerts.slice(0, 4).map((cert, i) => (
          <div key={i} className={`${i === 0 ? 'md:col-span-4' : 'md:col-span-4'} bg-white border border-[#c3c6ce] p-6 rounded-xl hover:border-[#A68936] transition-colors relative group`}>
            <div className="mb-4 flex justify-between items-start">
              <span className="bg-[#e2e2e2] text-[#43474d] text-[12px] font-semibold px-2 py-1">
                {i === 0 ? 'IN PROGRESS' : 'ACTIVE'}
              </span>
              <MaterialIcon icon={i === 0 ? 'hourglass_top' : 'verified'} className="text-[#A68936]" />
            </div>
            <h3 className="text-xl font-semibold text-[#00162a] mb-2">{cert}</h3>
            {editing && (
              <button onClick={() => setEditCerts(prev => prev.filter((_, idx) => idx !== i))}
                className="absolute top-2 left-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all cursor-pointer bg-white rounded-full p-0.5 shadow-sm">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <p className="text-base text-[#43474d] mb-6">{i === 0 ? '65% Completed' : '100% Completed'}</p>
            <div className="w-full bg-[#e2e2e2] h-1 mb-6">
              <div className="bg-[#A68936] h-1" style={{ width: i === 0 ? '65%' : '100%' }} />
            </div>
            <button className="w-full bg-[#061A2A] text-white text-[14px] font-semibold py-3 hover:bg-[#00162a] transition-colors flex items-center justify-center gap-2">
              <MaterialIcon icon="play_arrow" className="text-[18px]" />
              {i === 0 ? 'RESUME MODULES' : 'VIEW CERTIFICATE'}
            </button>
          </div>
        ))}

        {/* Add Certification Card (edit mode) */}
        {editing && (
          <div className="md:col-span-4 border-2 border-dashed border-[#c3c6ce] p-6 rounded-xl flex flex-col items-center justify-center min-h-[200px]">
            <p className="text-sm font-semibold text-[#43474d] mb-3">Ajouter une certification</p>
            <div className="flex gap-2 w-full">
              <input value={newCert} onChange={e => setNewCert(e.target.value)}
                placeholder="Nom de la certification..."
                className="flex-1 bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newCert.trim()) { setEditCerts(prev => [...prev, newCert.trim()]); setNewCert(''); } } }} />
              <button onClick={() => { if (newCert.trim()) { setEditCerts(prev => [...prev, newCert.trim()]); setNewCert(''); } }}
                className="px-3 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Image Card */}
        <div className="md:col-span-8 rounded-xl overflow-hidden relative border border-[#c3c6ce] min-h-[200px]">
          <div className="absolute inset-0 bg-gradient-to-r from-[#061A2A] to-transparent z-10" />
          <div className="absolute inset-0 bg-[#0d2b45]" />
          <div className="relative z-20 p-8 h-full flex flex-col justify-end">
            <h3 className="text-[28px] font-semibold text-white mb-2">Strategic Leadership in Maritime Affairs</h3>
            <p className="text-white/70 text-base max-w-md">
              Open enrollment for the Q3 2024 cohort. Join the next generation of maritime excellence.
            </p>
          </div>
        </div>
      </section>

      {/* Verification Registry */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-16 mb-16">
        <div className="bg-white border border-[#c3c6ce] rounded-xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-[#c3c6ce] bg-white flex justify-between items-center">
            <div>
              <h2 className="text-[28px] font-semibold text-[#00162a]">Verification Registry Logs</h2>
              <p className="text-base text-[#43474d]">Immutable blockchain-verified certification events.</p>
            </div>
            <div className="hidden sm:flex gap-4">
              <div className="flex items-center gap-2 text-[#43474d] text-[12px] font-semibold">
                <span className="w-3 h-3 rounded-full bg-green-500" />
                Blockchain Online
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f3f3]">
                  <th className="px-6 py-4 text-[14px] font-semibold text-[#00162a]">Event Type</th>
                  <th className="px-6 py-4 text-[14px] font-semibold text-[#00162a]">Issue Date</th>
                  <th className="px-6 py-4 text-[14px] font-semibold text-[#00162a]">Authority</th>
                  <th className="px-6 py-4 text-[14px] font-semibold text-[#00162a]">Registry Hash</th>
                  {editing && <th className="px-6 py-4 text-[14px] font-semibold text-[#00162a] text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6ce]">
                {registryLogs.map((log, i) => (
                  <tr key={i} className={`hover:bg-[#eeeeee] transition-colors ${i % 2 === 0 ? 'bg-[rgba(232,213,163,0.05)]' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <MaterialIcon icon={log.icon} className={log.iconClass} />
                        <span className="text-base font-semibold">{log.event}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-base text-[#43474d]">{log.date}</td>
                    <td className="px-6 py-4 text-[12px] font-semibold text-[#00162a] uppercase">{log.authority}</td>
                    <td className="px-6 py-4">
                      <code className="bg-[#e2e2e2] px-2 py-1 rounded text-xs font-mono text-[#43474d]">{log.hash}</code>
                    </td>
                    {editing && (
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => setRegistryLogs(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600 transition-colors cursor-pointer">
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
            <div className="p-4 bg-[#f3f3f3] flex gap-2 border-t border-[#c3c6ce]">
              <input value={newRegistryEvent} onChange={e => setNewRegistryEvent(e.target.value)}
                placeholder="Nouvel événement de registre..."
                className="flex-1 bg-white border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRegistryLog(); } }} />
              <button onClick={addRegistryLog} className="px-3 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg hover:bg-[#1A4A6B] transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter</span>
              </button>
            </div>
          )}
          {!editing && (
            <div className="p-4 bg-[#f3f3f3] text-center">
              <button className="text-[#00162a] text-[14px] font-semibold hover:underline">Download Full Registry Report</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
