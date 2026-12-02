import React from 'react';
import { NgoMember, NgoActivityReport, NgoTask, FieldSurveyOpinion } from '../../types';
import { NgoGeofenceAlert, NgoGeofenceLog } from './types';
import { SyncModalState, OfflineQueueItem, MapPinState, TaskTemplate } from './types';
import NgoCalendarWidget from './NgoCalendarWidget';
import NgoDailyLogger from './NgoDailyLogger';
import { NgoMemberProfile } from '../NgoMemberProfile';

interface NgoDashboardProps {
  // Data
  members: NgoMember[]; setMembers: (m: NgoMember[]) => void;
  reports: NgoActivityReport[]; setReports: (r: NgoActivityReport[]) => void;
  tasks: NgoTask[]; setTasks: (t: NgoTask[]) => void;
  surveys: FieldSurveyOpinion[]; setSurveys: (s: FieldSurveyOpinion[]) => void;
  currentUser: NgoMember | null;
  // Activity logger
  dailyActType: string; setDailyActType: (v: string) => void;
  dailyHours: number; setDailyHours: (v: number) => void;
  dailyNotes: string; setDailyNotes: (v: string) => void;
  dailyRegion: string; setDailyRegion: (v: string) => void;
  capturedPhoto: string | null; capturedCoords: string | null; isCameraActive: boolean;
  setCapturedPhoto: (v: string | null) => void; setCapturedCoords: (v: string | null) => void; setIsCameraActive: (v: boolean) => void;
  // Calendar
  selectedCalendarDate: string; setSelectedCalendarDate: (v: string) => void;
  calendarMonth: number; setCalendarMonth: (v: number) => void;
  calendarYear: number; setCalendarYear: (v: number) => void;
  // Report draft
  reportTitle: string; reportRegion: string;
  // Idb
  idbCachedReports: NgoActivityReport[]; loadIdbCache: () => Promise<void>;
  // Nudge
  nudgeLimitHour: number; setNudgeLimitHour: (v: number) => void;
  sentNudges: Record<string, string>;
  // Scanner
  setIsScannerOpen: (v: boolean) => void; setScannerTargetField: (v: any) => void;
  // Misc
  isCurrentlyOnline: boolean;
  handleLogDailyActivity: (e: React.FormEvent) => void;
  handleUpdateTaskStatus: (taskId: string, status: 'todo' | 'in_progress' | 'completed') => void;
  setActiveTab: (v: string) => void;
  triggerToast: (msg: string) => void;
  playSystemSound: () => void;
  getRoleLabel: (s: string) => string;
  clearCachedFieldReports: () => Promise<void>;
  saveNgoReports: (r: NgoActivityReport[]) => void;
  getNgoReports: () => NgoActivityReport[];
}

export default function NgoDashboard(props: NgoDashboardProps) {
  const {
    reports, surveys, tasks, members, currentUser,
    dailyActType, setDailyActType, dailyHours, setDailyHours,
    dailyNotes, setDailyNotes, dailyRegion, setDailyRegion,
    capturedPhoto, capturedCoords, isCameraActive,
    setCapturedPhoto, setCapturedCoords, setIsCameraActive,
    selectedCalendarDate, setSelectedCalendarDate,
    calendarMonth, setCalendarMonth, calendarYear, setCalendarYear,
    reportTitle, reportRegion,
    idbCachedReports, loadIdbCache,
    nudgeLimitHour, setNudgeLimitHour, sentNudges,
    setIsScannerOpen, setScannerTargetField,
    isCurrentlyOnline,
    handleLogDailyActivity, handleUpdateTaskStatus, setActiveTab,
    triggerToast, playSystemSound, getRoleLabel,
    clearCachedFieldReports, saveNgoReports, getNgoReports,
  } = props;

  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayReports = reports.filter((r) => r.memberId === currentUser?.id && r.date === todayDateStr).length;
  const todaySurveys = surveys.filter((s) => s.investigatorId === currentUser?.id && s.date === todayDateStr).length;
  const totalToday = todayReports + todaySurveys;
  const receivedNudge = currentUser ? sentNudges[currentUser.id] : undefined;

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-300">
      {/* Nudge banner */}
      {currentUser && (currentUser.role === 'investigator' || currentUser.role === 'agent') && (() => {
        if (totalToday === 0) {
          return (
            <div className="bg-[#2a131b] border-2 border-rose-500/45 p-4 rounded-xl space-y-3 shadow-lg text-left">
              <div className="flex justify-between items-start gap-4 flex-wrap">
                <div className="flex gap-2.5">
                  <span className="text-xl">🚨</span>
                  <div>
                    <h4 className="text-rose-400 font-bold text-xs uppercase tracking-wider">
                      {receivedNudge ? '⚠️ NUDGE ACTIF' : '📢 RAPPORT MANQUANT'}
                    </h4>
                    <p className="text-gray-300 text-[10.5px] leading-relaxed mt-0.5">
                      {receivedNudge
                        ? `Relance du ${new Date(receivedNudge).toLocaleDateString('fr-FR')}. Veuillez saisir vos notes.`
                        : `Seuil limite : ${nudgeLimitHour}h00. Aucune fiche aujourd'hui.`}
                    </p>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 bg-rose-500/20 text-rose-400 font-mono text-[8px] font-bold rounded">Limite: {nudgeLimitHour}h</span>
              </div>
              <div className="flex items-center gap-3 pt-1 flex-wrap text-xs">
                <button onClick={() => setActiveTab('survey')}
                  className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[9px] font-black uppercase rounded cursor-pointer">
                  📝 Saisir maintenant
                </button>
                <div className="flex items-center gap-1 text-[9.5px] text-gray-400">
                  <span>Rappel:</span>
                  <select value={nudgeLimitHour} onChange={(e) => setNudgeLimitHour(parseInt(e.target.value))}
                    className="bg-[#102D45] text-white border border-white/10 rounded px-1.5 py-0.5 font-mono text-[9px]">
                    {[12, 15, 17, 19, 21].map((h) => <option key={h} value={h}>{h}h00</option>)}
                  </select>
                </div>
              </div>
            </div>
          );
        }
        return (
          <div className="bg-[#102324] border border-emerald-500/30 p-3.5 rounded-xl text-left flex justify-between items-center text-xs text-gray-300">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-bold">✓</span>
              <span><strong>Dépôt en règle :</strong> Activité loguée aujourd'hui.</span>
            </div>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 font-mono text-[8px] uppercase font-bold rounded">OK</span>
          </div>
        );
      })()}

      {/* Member Profile */}
      {currentUser && <NgoMemberProfile user={currentUser} reports={reports} tasks={tasks} surveys={surveys} />}

      {/* Role-based modules */}
      <div className="bg-[#102D45]/90 rounded-2xl border border-white/5 p-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4">
          <h3 className="font-heading text-sm font-extrabold text-white flex items-center gap-2">
            <span className="p-1 px-2.5 bg-[#C9A84C]/15 text-[#C9A84C] font-mono text-[10px] rounded-md border border-[#C9A84C]/20 uppercase">
              🎭 Rôle: {getRoleLabel(currentUser?.role || '')}
            </span>
          </h3>
        </div>

        {currentUser?.role === 'leadership' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">🎯 Délégation</h4>
              <p className="text-gray-400 text-[11px]">Formuler de nouveaux objectifs d'impact.</p>
              <button onClick={() => setActiveTab('admin-desk')}
                className="w-full py-2.5 bg-[#C9A84C] hover:bg-amber-400 text-[#091A2A] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer">
                Planificateur d'Objectifs →
              </button>
            </div>
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">📁 Approbations</h4>
              <p className="text-gray-400 text-[11px]">Rapports en attente: {reports.filter((r) => r.status === 'pending').length}</p>
              <button onClick={() => setActiveTab('admin-desk')}
                className="w-full mt-2 py-2 bg-[#1ABB9C]/10 hover:bg-[#1ABB9C]/20 border border-[#1ABB9C]/20 text-[#1ABB9C] rounded-lg font-mono text-[10px] font-bold uppercase cursor-pointer">
                Réviser →
              </button>
            </div>
          </div>
        )}

        {currentUser?.role === 'agent' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">✍️ Rapport</h4>
              <div className="bg-[#0F293E] p-3 rounded-lg border border-white/5 text-[10.5px]">
                <span className="text-xs font-bold text-[#1ABB9C] flex items-center gap-1.5 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1ABB9C] animate-pulse"></span>
                  Brouillon: {reportTitle || '(vide)'} / {reportRegion}
                </span>
              </div>
              <button onClick={() => setActiveTab('report')}
                className="w-full py-2.5 bg-[#1ABB9C] hover:bg-emerald-400 text-[#091A2A] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer">
                Ouvrir le Formulaire →
              </button>
            </div>
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">📅 Missions</h4>
              <p className="text-gray-400 text-[11px]">
                {tasks.filter((t) => t.assignedToId === currentUser?.id && t.status !== 'completed').length} mission(s) en cours
              </p>
              <button onClick={() => { const el = document.getElementById('integrated-calendar-section'); el?.scrollIntoView({ behavior: 'smooth' }); }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-lg text-[10px] font-bold uppercase cursor-pointer">
                Voir le Calendrier ↑
              </button>
            </div>
          </div>
        )}

        {currentUser?.role === 'investigator' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">🎙️ Sondages</h4>
              <div className="bg-[#0F293E] p-3 rounded-lg border border-white/5 text-[10.5px]">
                <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5 mb-1 animate-pulse">🛰️ GPS Connecté</span>
              </div>
              <button onClick={() => setActiveTab('survey')}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer">
                Lancer un Sondage →
              </button>
            </div>
            <div className="bg-[#091D2F] p-5 rounded-xl border border-white/5 space-y-4">
              <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">💾 Cache Local</h4>
              <div className="bg-[#0F293E] p-3.5 rounded-lg border border-white/5 space-y-2 text-[11px]">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-mono">En cache:</span>
                  <span className="px-2 py-0.5 bg-[#C9A84C]/10 text-[#C9A84C] font-mono font-bold rounded">{idbCachedReports.length}</span>
                </div>
              </div>
              {idbCachedReports.length > 0 && (
                <button onClick={() => {
                  if (!isCurrentlyOnline) { triggerToast('Hors-ligne: impossible.'); return; }
                  const stored = getNgoReports();
                  let latest = [...stored];
                  let count = 0;
                  idbCachedReports.forEach((cr) => {
                    if (!latest.some((r: any) => r.id === cr.id)) { latest = [{ ...cr } as NgoActivityReport, ...latest]; count++; }
                  });
                  saveNgoReports(latest);
                  clearCachedFieldReports().then(() => { loadIdbCache(); triggerToast(`🔄 ${count} synchronisé(s) !`); });
                }}
                  className={`w-full py-2 border text-[10px] uppercase font-bold rounded-lg font-mono cursor-pointer ${isCurrentlyOnline ? 'bg-[#1ABB9C]/10 hover:bg-[#1ABB9C]/25 text-[#1ABB9C] border-[#1ABB9C]/20' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed'}`}>
                  {isCurrentlyOnline ? '🔄 Forcer sync' : '🔇 Hors-ligne'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main layout: Left mobile frame, Right details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col items-center">
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Terminal Mobile
          </span>
          <NgoDailyLogger
            dailyActType={dailyActType} setDailyActType={setDailyActType}
            dailyHours={dailyHours} setDailyHours={setDailyHours}
            dailyNotes={dailyNotes} setDailyNotes={setDailyNotes}
            dailyRegion={dailyRegion} setDailyRegion={setDailyRegion}
            capturedPhoto={capturedPhoto} capturedCoords={capturedCoords} isCameraActive={isCameraActive}
            handleLogDailyActivity={handleLogDailyActivity}
            setCapturedPhoto={setCapturedPhoto} setCapturedCoords={setCapturedCoords} setIsCameraActive={setIsCameraActive}
            setIsScannerOpen={setIsScannerOpen} setScannerTargetField={setScannerTargetField}
            triggerToast={triggerToast} playSystemSound={playSystemSound}
          />
        </div>
        <div className="lg:col-span-7 space-y-6">
          <div id="integrated-calendar-section">
            <NgoCalendarWidget
              calendarMonth={calendarMonth} calendarYear={calendarYear} selectedCalendarDate={selectedCalendarDate}
              setCalendarMonth={setCalendarMonth} setCalendarYear={setCalendarYear} setSelectedCalendarDate={setSelectedCalendarDate}
              tasks={tasks} currentUser={currentUser} reports={reports} surveys={surveys}
              handleUpdateTaskStatus={handleUpdateTaskStatus} playSystemSound={playSystemSound}
            />
          </div>

          {/* Assigned tasks */}
          <div className="bg-[#102D45] p-5 rounded-xl border border-white/5 space-y-4">
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-wider flex items-center gap-2">
              <span className="p-1 bg-yellow-500/10 rounded text-yellow-500">🛰️</span>
              Missions ({tasks.filter((t) => t.assignedToId === currentUser?.id).length})
            </h4>
            <div className="space-y-3">
              {tasks.filter((t) => t.assignedToId === currentUser?.id).map((task) => (
                <div key={task.id} className="p-4 bg-[#091D2F] rounded-lg border border-white/5 text-xs flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  <div className="space-y-1">
                    <span className="font-bold text-white uppercase">{task.title}</span>
                    <p className="text-gray-400 font-sans leading-relaxed">{task.description}</p>
                    <div className="flex items-center gap-2 text-[9px] font-mono text-gray-500">
                      <span>📍 {task.region}</span>
                      <span>• {task.dueDate}</span>
                    </div>
                  </div>
                  <button onClick={() => handleUpdateTaskStatus(task.id, task.status)}
                    className={`py-1.5 px-3 rounded text-[9px] font-mono uppercase font-bold shrink-0 ${
                      task.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' :
                      task.status === 'in_progress' ? 'bg-amber-500/15 text-amber-400' : 'bg-indigo-500/15 text-indigo-400'}`}>
                    {task.status === 'completed' ? '✓ Terminée' : task.status === 'in_progress' ? '⚡ En cours' : '⊙ À débuter'}
                  </button>
                </div>
              ))}
              {tasks.filter((t) => t.assignedToId === currentUser?.id).length === 0 && (
                <div className="text-center py-4 text-[11px] text-gray-500 italic">Aucune mission.</div>
              )}
            </div>
          </div>

          {/* Activity history */}
          <div className="bg-[#102D45] p-5 rounded-xl border border-white/5 space-y-4">
            <h4 className="font-heading uppercase text-xs font-bold text-white tracking-wider flex items-center gap-2">
              <span className="p-1 bg-[#1ABB9C]/10 rounded text-[#1ABB9C]">📋</span>
              Historique ({reports.filter((r) => r.memberId === currentUser?.id).length})
            </h4>
            <div className="space-y-3 max-h-[220px] overflow-y-auto">
              {reports.filter((r) => r.memberId === currentUser?.id).map((entry) => (
                <div key={entry.id} className="p-3 bg-[#091D2F] rounded-lg border border-white/5 text-[11px] space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-white uppercase block">{entry.title}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase font-bold shrink-0 ${
                      entry.status === 'reviewed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                      {entry.status === 'reviewed' ? 'Approuvé' : 'En examen'}
                    </span>
                  </div>
                  <p className="text-gray-400 leading-normal font-sans italic">{entry.content.split('\n')[0]}</p>
                </div>
              ))}
              {reports.filter((r) => r.memberId === currentUser?.id).length === 0 && (
                <div className="text-center py-6 text-xs text-gray-500 italic">Aucun rapport soumis.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
