import React from 'react';
import { FileText, UserPlus, Briefcase, Radio, Star, Activity, Bell } from 'lucide-react';
import { NgoMember, NgoActivityReport, NgoTask, FieldSurveyOpinion } from '../../types';
import { NgoGeofenceAlert, NgoGeofenceLog } from './types';
import { TaskTemplate } from './types';

interface NgoAdminPanelProps {
  members: NgoMember[];
  reports: NgoActivityReport[];
  tasks: NgoTask[];
  surveys: FieldSurveyOpinion[];
  // Task assigner
  taskTitle: string; setTaskTitle: (v: string) => void;
  taskDesc: string; setTaskDesc: (v: string) => void;
  taskAssigneeId: string; setTaskAssigneeId: (v: string) => void;
  taskRegion: string; setTaskRegion: (v: string) => void;
  taskDueDate: string; setTaskDueDate: (v: string) => void;
  taskUrgency: 'low' | 'medium' | 'high'; setTaskUrgency: (v: any) => void;
  selectedTemplateId: string; setSelectedTemplateId: (v: string) => void;
  saveAsTemplate: boolean; setSaveAsTemplate: (v: boolean) => void;
  newTemplateName: string; setNewTemplateName: (v: string) => void;
  taskTemplates: TaskTemplate[];
  // Admin member reg
  adminRegName: string; setAdminRegName: (v: string) => void;
  adminRegEmail: string; setAdminRegEmail: (v: string) => void;
  adminRegPhone: string; setAdminRegPhone: (v: string) => void;
  adminRegRole: 'investigator' | 'agent' | 'leadership'; setAdminRegRole: (r: any) => void;
  adminRegOrg: string; setAdminRegOrg: (v: string) => void;
  // Geofencing
  geofenceAlerts: NgoGeofenceAlert[]; setGeofenceAlerts: (v: NgoGeofenceAlert[]) => void;
  geofenceLogs: NgoGeofenceLog[]; setGeofenceLogs: (v: NgoGeofenceLog[]) => void;
  geoInvestigatorId: string; setGeoInvestigatorId: (v: string) => void;
  geoRegion: string; setGeoRegion: (v: string) => void;
  geoAlertOnLeave: boolean; setGeoAlertOnLeave: (v: boolean) => void;
  geoAlertOnEnter: boolean; setGeoAlertOnEnter: (v: boolean) => void;
  // Handlers
  handleAssignTask: (e: React.FormEvent) => void;
  handleSelectTemplate: (templateId: string) => void;
  handleAdminRegisterMember: (e: React.FormEvent) => void;
  handleCreateGeofence: (e: React.FormEvent) => void;
  handleToggleGeofence: (id: string) => void;
  handleRemoveGeofence: (id: string) => void;
  handleExportCSV: (type: 'reports' | 'surveys') => void;
  handleExportPDF: () => void;
  handleApproveReport: (reportId: string) => void;
  triggerToast: (msg: string) => void;
  playSystemSound: () => void;
  getSubjectLabel: (s: string) => string;
  getRoleLabel: (s: string) => string;
}

export default function NgoAdminPanel(props: NgoAdminPanelProps) {
  const {
    members, reports, tasks, surveys,
    taskTitle, setTaskTitle, taskDesc, setTaskDesc,
    taskAssigneeId, setTaskAssigneeId, taskRegion, setTaskRegion,
    taskDueDate, setTaskDueDate, taskUrgency, setTaskUrgency,
    selectedTemplateId, setSelectedTemplateId,
    saveAsTemplate, setSaveAsTemplate, newTemplateName, setNewTemplateName,
    taskTemplates,
    adminRegName, setAdminRegName, adminRegEmail, setAdminRegEmail,
    adminRegPhone, setAdminRegPhone, adminRegRole, setAdminRegRole, adminRegOrg, setAdminRegOrg,
    geofenceAlerts, geofenceLogs,
    geoInvestigatorId, setGeoInvestigatorId, geoRegion, setGeoRegion,
    geoAlertOnLeave, setGeoAlertOnLeave, geoAlertOnEnter, setGeoAlertOnEnter,
    handleAssignTask, handleSelectTemplate, handleAdminRegisterMember,
    handleCreateGeofence, handleToggleGeofence, handleRemoveGeofence,
    handleExportCSV, handleExportPDF, handleApproveReport,
    triggerToast, playSystemSound, getSubjectLabel, getRoleLabel,
  } = props;

  return (
    <div className="space-y-8 text-left animate-in fade-in duration-300" id="ngo-admin-desk-command">
      {/* KPI Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#102D45] p-4 rounded-xl border border-white/5">
          <span className="text-gray-500 font-mono text-[9px] uppercase font-bold">Enquêteurs</span>
          <p className="text-[#C9A84C] text-xl font-bold font-mono mt-1">{members.filter(m => m.role === 'investigator').length}</p>
        </div>
        <div className="bg-[#102D45] p-4 rounded-xl border border-white/5">
          <span className="text-gray-500 font-mono text-[9px] uppercase font-bold">Missions</span>
          <p className="text-white text-xl font-bold font-mono mt-1">{tasks.length}</p>
        </div>
        <div className="bg-[#102D45] p-4 rounded-xl border border-white/5">
          <span className="text-gray-500 font-mono text-[9px] uppercase font-bold">Opinions</span>
          <p className="text-[#1ABB9C] text-xl font-bold font-mono mt-1">{surveys.length}</p>
        </div>
        <div className="bg-[#102D45] p-4 rounded-xl border border-white/5">
          <span className="text-gray-500 font-mono text-[9px] uppercase font-bold">Membres</span>
          <p className="text-white text-xl font-bold font-mono mt-1">{members.length}</p>
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-gradient-to-r from-[#102D45] to-[#123856] p-5 rounded-2xl border border-[#C9A84C]/25 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="text-white text-xs font-mono uppercase tracking-widest font-extrabold flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C9A84C]" />
            Exports d'Impact
          </h4>
          <p className="text-gray-400 text-xs font-sans max-w-2xl">Exportez les données de terrain collectées.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button onClick={() => handleExportCSV('reports')}
            className="px-3.5 py-2 bg-[#091D2F] hover:bg-[#0D243A] text-gray-300 font-mono text-[10px] uppercase font-bold rounded-lg border border-white/5 transition-colors cursor-pointer">
            📥 Activités (CSV)
          </button>
          <button onClick={() => handleExportCSV('surveys')}
            className="px-3.5 py-2 bg-[#091D2F] hover:bg-[#0D243A] text-gray-300 font-mono text-[10px] uppercase font-bold rounded-lg border border-white/5 transition-colors cursor-pointer">
            📥 Enquêtes (CSV)
          </button>
          <button onClick={handleExportPDF}
            className="px-4 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] font-mono text-[10px] uppercase font-bold rounded-lg transition-all cursor-pointer shadow-md">
            📄 PDF Imprimable
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live survey feed */}
        <div className="lg:col-span-7 bg-[#102D45] p-5 rounded-2xl border border-white/5 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
              Flux Live des Opinions
            </h4>
          </div>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {surveys.map((survey) => (
              <div key={survey.id} className="p-4 bg-[#091D2F] rounded-xl border border-[#C9A84C]/10 hover:border-[#C9A84C]/30 transition-all">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <span className="px-2 py-0.5 bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-[8px] font-bold uppercase rounded border border-[#C9A84C]/10">
                      {getSubjectLabel(survey.subject)}
                    </span>
                    <h5 className="font-bold text-white text-xs mt-2 uppercase">{survey.respondentGroup}</h5>
                  </div>
                  <div className="flex gap-0.5 text-[#C9A84C]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < survey.satisfactionLevel ? 'fill-current' : 'text-gray-700'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-300 text-xs font-sans italic mt-2.5 bg-[#0D243A]/30 p-2.5 rounded border border-white/5">« {survey.opinionText} »</p>
                <div className="flex justify-between text-[8px] font-mono text-gray-500 mt-2.5 pt-2 border-t border-white/5">
                  <span>🔍 {survey.investigatorName}</span>
                  <span>📅 {survey.date} · {survey.region}</span>
                </div>
              </div>
            ))}
            {surveys.length === 0 && <div className="text-center py-10 text-xs text-gray-500">Aucune opinion.</div>}
          </div>
        </div>

        {/* Right: Task assigner + member registration */}
        <div className="lg:col-span-5 space-y-6">
          {/* Task assigner */}
          <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <Briefcase className="w-4 h-4 text-[#C9A84C]" />
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">Assigner une Mission</h4>
            </div>
            <form onSubmit={handleAssignTask} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">📁 Modèle</label>
                <select value={selectedTemplateId} onChange={(e) => handleSelectTemplate(e.target.value)}
                  className="w-full bg-[#0D243A] text-[#C9A84C] border border-white/10 rounded-lg py-1.5 px-2.5 text-xs outline-none cursor-pointer font-bold font-mono">
                  <option value="">-- Appliquer un modèle --</option>
                  {taskTemplates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Titre *</label>
                <input type="text" required placeholder="Ex: Valider microfinance FCT"
                  value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none focus:border-[#C9A84C]" />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Assigner *</label>
                <select required value={taskAssigneeId} onChange={(e) => setTaskAssigneeId(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none cursor-pointer font-mono">
                  <option value="">-- Choisir --</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name} ({getRoleLabel(m.role)})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#c9a84c] mb-1 font-bold">Région *</label>
                  <input type="text" required value={taskRegion} onChange={(e) => setTaskRegion(e.target.value)}
                    className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-2 px-2.5 text-xs outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Échéance *</label>
                  <input type="date" required value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-1.5 px-2 text-xs outline-none font-mono" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="chk-urgency" checked={taskUrgency === 'high'}
                  onChange={() => setTaskUrgency(taskUrgency === 'high' ? 'medium' : 'high')}
                  className="w-3.5 h-3.5 accent-rose-500 cursor-pointer" />
                <label htmlFor="chk-urgency" className="text-[9px] uppercase font-mono text-gray-300 font-bold cursor-pointer">Haute priorité</label>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input type="checkbox" id="chk-template" checked={saveAsTemplate}
                  onChange={(e) => setSaveAsTemplate(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#1ABB9C] cursor-pointer" />
                <label htmlFor="chk-template" className="text-[9px] uppercase font-mono text-gray-300 font-bold cursor-pointer">💾 Sauver comme modèle</label>
              </div>
              {saveAsTemplate && (
                <input type="text" required placeholder="Nom du modèle" value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  className="w-full bg-[#091D2F] text-white border border-[#C9A84C]/35 rounded-lg py-1 px-2.5 text-xs outline-none" />
              )}
              <button type="submit"
                className="w-full py-2.5 bg-[#1ABB9C] hover:bg-emerald-400 text-[#0D2B45] font-heading text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer">
                Créer la Mission 🎯
              </button>
            </form>
          </div>

          {/* Admin member registration */}
          <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <UserPlus className="w-4 h-4 text-[#1ABB9C]" />
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">Enregistrer un Membre</h4>
            </div>
            <form onSubmit={handleAdminRegisterMember} className="space-y-3">
              <input type="text" required placeholder="Nom complet"
                value={adminRegName} onChange={(e) => setAdminRegName(e.target.value)}
                className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-1.5 px-2.5 text-xs outline-none" />
              <div className="grid grid-cols-2 gap-2">
                <input type="email" required placeholder="Email" value={adminRegEmail}
                  onChange={(e) => setAdminRegEmail(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-1.5 px-2.5 text-xs outline-none font-mono" />
                <input type="text" placeholder="Téléphone" value={adminRegPhone}
                  onChange={(e) => setAdminRegPhone(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border border-white/5 rounded-lg py-1.5 px-2.5 text-xs outline-none font-mono" />
              </div>
              <button type="submit"
                className="w-full py-2 bg-[#E8D5A3] hover:bg-[#C9A84C] text-[#0D2B45] font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg transition-colors cursor-pointer">
                Enregistrer
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Geofencing panel */}
      <div className="bg-[#102D45] p-5 rounded-2xl border border-rose-500/15 space-y-6 shadow-xl" id="geofencing-control-panel">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <span className="text-lg">🛰️</span>
          <div>
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">Barriérage Géographique</h4>
            <p className="text-[10px] text-gray-400 font-sans">Surveillez les mouvements des enquêteurs</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <form onSubmit={handleCreateGeofence} className="bg-[#091D2F] p-4 rounded-xl border border-white/5 space-y-3">
              <select required value={geoInvestigatorId} onChange={(e) => setGeoInvestigatorId(e.target.value)}
                className="w-full bg-[#0D243A] text-white border border-white/10 rounded-lg py-1.5 px-2 text-xs outline-none">
                <option value="">-- Membre --</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select value={geoRegion} onChange={(e) => setGeoRegion(e.target.value)}
                  className="w-full bg-[#0D243A] text-white border border-white/10 rounded-lg py-1.5 px-2 text-xs outline-none">
                  {['Grand-Bassam', 'Bouaké', 'Yamoussoukro', 'Gagnoa', 'Bondoukou', 'San Pedro', 'Abidjan-Riviera'].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <div className="flex gap-2 items-center bg-[#0D243A]/60 p-2 rounded-lg text-[9px]">
                  <label className="flex items-center gap-1 text-gray-300 cursor-pointer">
                    <input type="checkbox" checked={geoAlertOnEnter} onChange={(e) => setGeoAlertOnEnter(e.target.checked)}
                      className="accent-rose-500 w-3 h-3" /> IN
                  </label>
                  <label className="flex items-center gap-1 text-gray-300 cursor-pointer">
                    <input type="checkbox" checked={geoAlertOnLeave} onChange={(e) => setGeoAlertOnLeave(e.target.checked)}
                      className="accent-rose-500 w-3 h-3" /> OUT
                  </label>
                </div>
              </div>
              <button type="submit"
                className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[9px] uppercase font-bold tracking-widest rounded-lg cursor-pointer">
                Créer la Barrière
              </button>
            </form>
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono text-[#C9A84C] font-extrabold">Barrières ({geofenceAlerts.length})</span>
              {geofenceAlerts.map((rule) => (
                <div key={rule.id} className="p-3 bg-[#091D2F] rounded-xl border border-white/5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white">{rule.investigatorName}</span>
                    <span className="ml-2 px-1 rounded text-[7.5px] font-mono bg-emerald-500/15 text-emerald-400">{rule.isActive ? 'ACTIF' : 'SILENT'}</span>
                    <p className="text-gray-400 text-[11px]">📍 {rule.assignedRegion}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => handleToggleGeofence(rule.id)}
                      className="px-2 py-1 rounded font-mono text-[8.5px] uppercase font-bold cursor-pointer bg-[#C9A84C]/15 text-[#C9A84C] border border-[#C9A84C]/20">
                      {rule.isActive ? 'Stop' : 'Start'}
                    </button>
                    <button onClick={() => handleRemoveGeofence(rule.id)}
                      className="p-1 text-rose-400 hover:bg-rose-500/10 rounded cursor-pointer text-xs">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 bg-[#091D2F] p-4 rounded-xl border border-white/5 space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="font-heading uppercase text-[10px] text-gray-300 font-bold tracking-wider">📡 Registre GPS</span>
              {geofenceLogs.length > 0 && (
                <button onClick={() => { /* clear handled by parent via props */ }}
                  className="text-gray-500 hover:text-white font-mono text-[8px] uppercase font-bold">Vider ✕</button>
              )}
            </div>
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
              {geofenceLogs.map((log) => (
                <div key={log.id} className={`p-3 rounded-lg border text-xs flex gap-3 items-start ${
                  log.action === 'entered' ? 'bg-emerald-500/5 border-emerald-500/15' : 'bg-rose-500/5 border-rose-500/15'}`}>
                  <span className={`p-1 rounded font-mono text-[8.5px] font-extrabold uppercase ${
                    log.action === 'entered' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {log.action === 'entered' ? 'IN' : 'OUT'}
                  </span>
                  <div>
                    <p className="text-gray-200 text-[11px]"><strong>{log.investigatorName}</strong> {log.action === 'entered' ? 'a rejoint' : 'a quitté'} <strong>{log.region}</strong></p>
                    <span className="text-[8px] font-mono text-gray-500">{new Date(log.timestamp).toLocaleString('fr-FR')}</span>
                  </div>
                </div>
              ))}
              {geofenceLogs.length === 0 && <div className="text-center py-6 text-[11px] text-gray-500 italic">Aucun mouvement.</div>}
            </div>
          </div>
        </div>
      </div>

      {/* Reports approval */}
      <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5 space-y-4 shadow-xl">
        <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[#C9A84C]" />
          Approbation des Rapports
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((report) => (
            <div key={report.id} className="p-4 bg-[#091D2F] rounded-xl border border-white/5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="font-mono text-[9px] text-[#C9A84C] font-bold uppercase">{report.region}</span>
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[8px] uppercase ${
                    report.status === 'reviewed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                    {report.status === 'reviewed' ? 'Approuvé' : 'En attente'}
                  </span>
                </div>
                <h5 className="font-bold text-white text-xs uppercase">{report.title}</h5>
                <p className="text-gray-400 text-xs mt-2 leading-relaxed">{report.content}</p>
                {report.evidencePhoto && (
                  <div className="mt-2 rounded overflow-hidden">
                    <img src={report.evidencePhoto} alt="Preuve" className="w-full h-24 object-cover" />
                  </div>
                )}
              </div>
              {report.status !== 'reviewed' && (
                <button onClick={() => handleApproveReport(report.id)}
                  className="mt-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[9px] uppercase font-bold rounded transition-colors cursor-pointer">
                  ✓ Approuver
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
