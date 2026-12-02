import { Activity, Bell } from 'lucide-react';
import { useNgoOperations } from './ngo/useNgoOperations';
import NgoAuthPanel from './ngo/NgoAuthPanel';
import NgoDashboard from './ngo/NgoDashboard';
import NgoSurveyPhone from './ngo/NgoSurveyPhone';
import NgoReportForm from './ngo/NgoReportForm';
import NgoTasksView from './ngo/NgoTasksView';
import NgoMissionOrders from './ngo/NgoMissionOrders';
import NgoAdminPanel from './ngo/NgoAdminPanel';
import NgoSyncModal from './ngo/NgoSyncModal';
import NgoCardRequest from './ngo/NgoCardRequest';
import { clearCachedFieldReports } from '../lib/idb';
import { saveNgoReports, getNgoReports } from '../lib/db';
import { playSystemSound, handleExportCSV, handleExportPDF, getSubjectLabel, getRoleLabel } from './ngo/utils';

export type { NgoGeofenceAlert, NgoGeofenceLog } from './ngo/types';

export default function NgoOperationsPortal() {
  const state = useNgoOperations();

  return (
    <div className="bg-[#0D2B45] text-white p-6 md:p-8 rounded-2xl border-2 border-[#C9A84C]/40 shadow-2xl relative overflow-hidden" id="ngo-operational-workspace">
      
      {/* Dynamic Background Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>

      {/* Toast */}
      {state.toastMessage && (
        <div className="fixed top-24 right-6 z-[999999] bg-[#E8D5A3] text-[#0D2B45] border border-[#C9A84C] py-3.5 px-5 rounded-xl font-medium tracking-wide shadow-2xl animate-in slide-in-from-top-4 flex items-center gap-2 max-w-sm text-xs font-semibold">
          <Bell className="w-4 h-4 text-[#0D2B45] shrink-0 animate-bounce" />
          <span>{state.toastMessage}</span>
        </div>
      )}

      {/* Sync Modal */}
      <NgoSyncModal syncModal={state.syncModal} setSyncModal={state.setSyncModal} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#C9A84C]/25 pb-6 mb-8 gap-4">
        <div>
          <span className="text-[#C9A84C] font-mono text-[9px] uppercase font-bold tracking-[0.25em] block">Dôme Administratif & Enquêtes</span>
          <h2 className="font-heading text-2xl md:text-3xl text-white uppercase tracking-wider font-semibold mt-1 flex items-center gap-2">
            <Activity className="text-[#1ABB9C] w-6 h-6 animate-pulse" />
            Espace Opérationnel des Membres & Enquêteurs
          </h2>
          <p className="text-gray-400 text-xs mt-1">
            Saisie de terrain des enquêteurs et planification des affectations de la fondation en direct.
          </p>
        </div>

        {state.isLoggedIn && state.currentUser && (
          <div className="flex items-center gap-3 bg-[#112F4C] px-4 py-2 rounded-xl border border-[#C9A84C]/20 text-xs shrink-0 select-none">
            <div className="w-8 h-8 rounded-full bg-[#C9A84C] text-[#0D2B45] font-black flex items-center justify-center font-mono">
              {state.currentUser.name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-white leading-none">{state.currentUser.name}</p>
              <span className="text-[10px] text-[#C9A84C] font-mono font-bold mt-0.5 inline-block bg-[#0D2B45] px-1.5 py-0.5 rounded uppercase border border-[#C9A84C]/10">
                {getRoleLabel(state.currentUser.role)}
              </span>
            </div>
            <button onClick={state.handleLogout}
              className="ml-3 px-2 py-1 bg-rose-500 hover:bg-rose-600 text-white font-mono text-[9px] uppercase font-bold tracking-wider rounded transition-colors cursor-pointer">
              Quitter
            </button>
          </div>
        )}
      </div>

      {!state.isLoggedIn ? (
        <NgoAuthPanel
          authEmail={state.authEmail} setAuthEmail={state.setAuthEmail}
          authId={state.authId} setAuthId={state.setAuthId}
          handleMemberLogin={state.handleMemberLogin}
          regName={state.regName} setRegName={state.setRegName}
          regEmail={state.regEmail} setRegEmail={state.setRegEmail}
          regPhone={state.regPhone} setRegPhone={state.setRegPhone}
          regOrg={state.regOrg} setRegOrg={state.setRegOrg}
          regRole={state.regRole} setRegRole={state.setRegRole}
          showRegistrationSuccess={state.showRegistrationSuccess}
          setShowRegistrationSuccess={state.setShowRegistrationSuccess}
          handleSelfRegistration={state.handleSelfRegistration}
        />
      ) : (
        <div className="space-y-6 flex flex-col">
          
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-3">
            <TabButton active={state.activeTab === 'dashboard'} onClick={() => state.setActiveTab('dashboard')} label="📈 Mon Dôme d'Activité" />
            
            {(state.currentUser?.role === 'leadership' || state.currentUser?.role === 'moderator' || state.currentUser?.role === 'president') && (
              <>
                <TabButton active={state.activeTab === 'admin-desk'} onClick={() => state.setActiveTab('admin-desk')} label="🛡️ Console d'Administration" />
                <TabButton active={state.activeTab === 'dynamic-org'} onClick={() => state.setActiveTab('dynamic-org')} label="🌳 Organigramme ONG" />
              </>
            )}

            {state.currentUser?.role === 'investigator' && (
              <TabButton active={state.activeTab === 'survey'} onClick={() => state.setActiveTab('survey')} label="📱 Saisie Enquêtes (Téléphone)" />
            )}

            <TabButton active={state.activeTab === 'report'} onClick={() => state.setActiveTab('report')} label="📝 Soumettre un Rapport" />
            <TabButton active={state.activeTab === 'tasks'} onClick={() => state.setActiveTab('tasks')} label={`🛰️ Mes Missions (${state.tasks.filter(t => t.assignedToId === state.currentUser?.id).length})`} />
            <TabButton active={state.activeTab === 'mission-orders'} onClick={() => { state.setActiveTab('mission-orders'); state.resetNewMissionOrderCount(); }} label={`📋 Ordres de Mission`} badge={state.newMissionOrderCount} count={state.missionOrders.filter(o => o.assignedToId === state.currentUser?.id).length} />
            <TabButton active={state.activeTab === 'card'} onClick={() => state.setActiveTab('card')} label="💳 Ma Carte Membre" />
          </div>

          {/* Dashboard */}
          {state.activeTab === 'dashboard' && (
            <NgoDashboard
              members={state.members} setMembers={state.setMembers}
              reports={state.reports} setReports={state.setReports}
              tasks={state.tasks} setTasks={state.setTasks}
              surveys={state.surveys} setSurveys={state.setSurveys}
              currentUser={state.currentUser}
              dailyActType={state.dailyActType} setDailyActType={state.setDailyActType}
              dailyHours={state.dailyHours} setDailyHours={state.setDailyHours}
              dailyNotes={state.dailyNotes} setDailyNotes={state.setDailyNotes}
              dailyRegion={state.dailyRegion} setDailyRegion={state.setDailyRegion}
              capturedPhoto={state.capturedPhoto} capturedCoords={state.capturedCoords}
              isCameraActive={state.isCameraActive}
              setCapturedPhoto={state.setCapturedPhoto} setCapturedCoords={state.setCapturedCoords}
              setIsCameraActive={state.setIsCameraActive}
              selectedCalendarDate={state.selectedCalendarDate}
              setSelectedCalendarDate={state.setSelectedCalendarDate}
              calendarMonth={state.calendarMonth} setCalendarMonth={state.setCalendarMonth}
              calendarYear={state.calendarYear} setCalendarYear={state.setCalendarYear}
              reportTitle={state.reportTitle} reportRegion={state.reportRegion}
              idbCachedReports={state.idbCachedReports} loadIdbCache={state.loadIdbCache}
              nudgeLimitHour={state.nudgeLimitHour} setNudgeLimitHour={state.setNudgeLimitHour}
              sentNudges={state.sentNudges}
              setIsScannerOpen={state.setIsScannerOpen} setScannerTargetField={state.setScannerTargetField}
              isCurrentlyOnline={state.isCurrentlyOnline}
              handleLogDailyActivity={state.handleLogDailyActivity}
              handleUpdateTaskStatus={state.handleUpdateTaskStatus}
              setActiveTab={state.setActiveTab as any}
              triggerToast={state.triggerToast}
              playSystemSound={playSystemSound}
              getRoleLabel={getRoleLabel}
              clearCachedFieldReports={clearCachedFieldReports as any}
              saveNgoReports={saveNgoReports}
              getNgoReports={getNgoReports}
            />
          )}

          {/* Survey Phone */}
          {state.activeTab === 'survey' && (
            <NgoSurveyPhone
              surveyRespondent={state.surveyRespondent} setRespondent={state.setRespondent}
              surveyRegion={state.surveyRegion} setSurveyRegion={state.setSurveyRegion}
              surveySubject={state.surveySubject} setSurveySubject={state.setSurveySubject}
              surveyOpinionText={state.surveyOpinionText} setSurveyOpinionText={state.setSurveyOpinionText}
              surveyRating={state.surveyRating} setSurveyRating={state.setSurveyRating}
              surveyCoords={state.surveyCoords} setSurveyCoords={state.setSurveyCoords}
              isGpsActive={state.isGpsActive} setIsGpsActive={state.setIsGpsActive}
              handleSubmitSurvey={state.handleSubmitSurvey}
              setIsScannerOpen={state.setIsScannerOpen} setScannerTargetField={state.setScannerTargetField}
              playSystemSound={playSystemSound}
              surveys={state.surveys} currentUser={state.currentUser}
              getSubjectLabel={getSubjectLabel}
            />
          )}

          {/* Report Form */}
          {state.activeTab === 'report' && (
            <NgoReportForm
              reportTitle={state.reportTitle} setReportTitle={state.setReportTitle}
              reportRegion={state.reportRegion} setReportRegion={state.setReportRegion}
              reportContent={state.reportContent} setReportContent={state.setReportContent}
              isDraftRestored={state.isDraftRestored} setIsDraftRestored={state.setIsDraftRestored}
              currentUser={state.currentUser}
              handleSubmitReport={state.handleSubmitReport}
            />
          )}

          {/* Tasks */}
          {state.activeTab === 'tasks' && (
            <NgoTasksView
              tasks={state.tasks} currentUser={state.currentUser}
              handleUpdateTaskStatus={state.handleUpdateTaskStatus}
            />
          )}

          {/* Mission Orders */}
          {state.activeTab === 'mission-orders' && (
            <NgoMissionOrders
              missionOrders={state.missionOrders}
              currentUser={state.currentUser}
              handlePrintMissionOrder={state.handlePrintMissionOrder}
              handleDownloadMissionOrder={state.handleDownloadMissionOrder}
            />
          )}

          {/* Card Request */}
          {state.activeTab === 'card' && state.currentUser && (
            <NgoCardRequest
              currentUser={state.currentUser}
              memberCards={state.memberCards}
              cardRequests={state.cardRequests}
              handleRequestCard={state.handleRequestCard}
              handlePrintCard={state.handlePrintCard}
            />
          )}

          {/* Admin Panel */}
          {state.activeTab === 'admin-desk' && (
            <NgoAdminPanel
              members={state.members} reports={state.reports} tasks={state.tasks} surveys={state.surveys}
              setGeofenceAlerts={state.setGeofenceAlerts} setGeofenceLogs={state.setGeofenceLogs}
              taskTitle={state.taskTitle} setTaskTitle={state.setTaskTitle}
              taskDesc={state.taskDesc} setTaskDesc={state.setTaskDesc}
              taskAssigneeId={state.taskAssigneeId} setTaskAssigneeId={state.setTaskAssigneeId}
              taskRegion={state.taskRegion} setTaskRegion={state.setTaskRegion}
              taskDueDate={state.taskDueDate} setTaskDueDate={state.setTaskDueDate}
              taskUrgency={state.taskUrgency} setTaskUrgency={state.setTaskUrgency}
              selectedTemplateId={state.selectedTemplateId} setSelectedTemplateId={state.setSelectedTemplateId}
              saveAsTemplate={state.saveAsTemplate} setSaveAsTemplate={state.setSaveAsTemplate}
              newTemplateName={state.newTemplateName} setNewTemplateName={state.setNewTemplateName}
              taskTemplates={state.taskTemplates}
              adminRegName={state.adminRegName} setAdminRegName={state.setAdminRegName}
              adminRegEmail={state.adminRegEmail} setAdminRegEmail={state.setAdminRegEmail}
              adminRegPhone={state.adminRegPhone} setAdminRegPhone={state.setAdminRegPhone}
              adminRegRole={state.adminRegRole} setAdminRegRole={state.setAdminRegRole}
              adminRegOrg={state.adminRegOrg} setAdminRegOrg={state.setAdminRegOrg}
              geofenceAlerts={state.geofenceAlerts} geofenceLogs={state.geofenceLogs}
              geoInvestigatorId={state.geoInvestigatorId} setGeoInvestigatorId={state.setGeoInvestigatorId}
              geoRegion={state.geoRegion} setGeoRegion={state.setGeoRegion}
              geoAlertOnLeave={state.geoAlertOnLeave} setGeoAlertOnLeave={state.setGeoAlertOnLeave}
              geoAlertOnEnter={state.geoAlertOnEnter} setGeoAlertOnEnter={state.setGeoAlertOnEnter}
              handleAssignTask={state.handleAssignTask}
              handleSelectTemplate={state.handleSelectTemplate}
              handleAdminRegisterMember={state.handleAdminRegisterMember}
              handleCreateGeofence={state.handleCreateGeofence}
              handleToggleGeofence={state.handleToggleGeofence}
              handleRemoveGeofence={state.handleRemoveGeofence}
              handleExportCSV={(type: 'reports' | 'surveys') => handleExportCSV(type, state.reports, state.surveys, state.triggerToast, playSystemSound)}
              handleExportPDF={() => handleExportPDF(state.reports, state.surveys)}
              handleApproveReport={state.handleApproveReport}
              triggerToast={state.triggerToast}
              playSystemSound={playSystemSound}
              getSubjectLabel={getSubjectLabel}
              getRoleLabel={getRoleLabel}
            />
          )}

          {/* Dynamic Org Tab (simplified) */}
          {state.activeTab === 'dynamic-org' && (
            <div className="bg-[#102D45] p-6 rounded-2xl border border-[#C9A84C]/20 text-center animate-in fade-in duration-300">
              <h3 className="font-heading text-lg text-white uppercase tracking-wider font-bold">🌳 Organigramme de la Fondation</h3>
              <div className="mt-6 space-y-4 max-w-2xl mx-auto">
                {[
                  { role: '👑 Présidence / Hub Central', count: state.members.filter(m => m.role === 'president').length, color: 'text-[#C9A84C]' },
                  { role: '🛡️ Membres de Direction', count: state.members.filter(m => m.role === 'leadership').length, color: 'text-blue-400' },
                  { role: '📝 Secrétariat / Gestion', count: state.members.filter(m => m.role === 'moderator').length, color: 'text-[#1ABB9C]' },
                  { role: '🛰️ Agents de Liaison', count: state.members.filter(m => m.role === 'agent').length, color: 'text-amber-400' },
                  { role: '🔍 Enquêteurs Terrain', count: state.members.filter(m => m.role === 'investigator').length, color: 'text-rose-400' },
                ].map((item) => (
                  <div key={item.role} className="flex justify-between items-center bg-[#091D2F] p-3 rounded-xl border border-white/5">
                    <span className={`font-bold text-sm ${item.color}`}>{item.role}</span>
                    <span className="px-3 py-1 bg-[#0D243A] rounded-lg font-mono text-white font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
              <p className="text-gray-400 text-xs mt-8 italic">Total des membres enregistrés : {state.members.length}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, label, badge, count }: { active: boolean; onClick: () => void; label: string; badge?: number; count?: number }) {
  return (
    <button onClick={onClick}
      className={`py-2 px-4 rounded-lg font-mono text-[11px] uppercase tracking-wide font-bold border transition-colors cursor-pointer relative ${
        active ? 'bg-[#C9A84C] text-[#0D2B45] border-[#C9A84C]' : 'bg-[#102D45] text-gray-400 border-white/5 hover:text-white'
      }`}>
      {label}
      {count !== undefined && <span className="ml-1.5 text-[10px]">({count})</span>}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center text-[7px] font-black">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </button>
  );
}
