
interface NgoCalendarWidgetProps {
  calendarMonth: number;
  calendarYear: number;
  selectedCalendarDate: string;
  setCalendarMonth: (v: number) => void;
  setCalendarYear: (v: number) => void;
  setSelectedCalendarDate: (v: string) => void;
  tasks: any[];
  currentUser: any;
  reports: any[];
  surveys: any[];
  handleUpdateTaskStatus: (taskId: string, status: 'todo' | 'in_progress' | 'completed') => void;
  playSystemSound: () => void;
}

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function NgoCalendarWidget(props: NgoCalendarWidgetProps) {
  const {
    calendarMonth, calendarYear, selectedCalendarDate,
    setCalendarMonth, setCalendarYear, setSelectedCalendarDate,
    tasks, currentUser, reports, surveys,
    handleUpdateTaskStatus, playSystemSound,
  } = props;

  const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const rawStartDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const offset = rawStartDay === 0 ? 6 : rawStartDay - 1;

  const days = [];
  for (let i = 0; i < offset; i++) days.push(<div key={`b-${i}`} className="p-2 opacity-0"></div>);
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = tasks.filter((t: any) => t.assignedToId === currentUser?.id && t.dueDate === dateStr);
    const dayReports = reports.filter((r: any) => r.memberId === currentUser?.id && r.date === dateStr);
    const daySurveys = surveys.filter((s: any) => s.investigatorId === currentUser?.id && s.date === dateStr);
    const hasTask = dayTasks.length > 0;
    const hasSub = dayReports.length + daySurveys.length > 0;
    const isSelected = selectedCalendarDate === dateStr;

    let style = 'bg-[#091D2F]/70 hover:bg-[#153450] text-[#E8D5A3]/90';
    if (isSelected) style = 'bg-[#C9A84C] text-[#0D2B45] font-extrabold scale-105 border border-white/10';
    else if (hasTask) style = 'bg-[#252518] hover:bg-[#343422] text-[#E8D5A3] border border-amber-500/10';
    else if (hasSub) style = 'bg-[#0A221E] hover:bg-[#0E352E] text-emerald-400 border border-emerald-500/10';

    days.push(
      <button key={`d-${d}`} type="button" onClick={() => { setSelectedCalendarDate(dateStr); playSystemSound(); }}
        className={`p-2 rounded-lg text-xs font-mono transition-all flex flex-col items-center justify-between h-11 cursor-pointer ${style}`}>
        <span className="font-bold">{d}</span>
        <div className="flex gap-0.5 justify-center w-full mt-1">
          {hasTask && <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-[#0D2B45]' : 'bg-amber-400'}`} />}
          {hasSub && <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-[#0D2B45]' : 'bg-[#1ABB9C]'}`} />}
        </div>
      </button>
    );
  }

  const dateStr = selectedCalendarDate;
  const dayTasks = tasks.filter((t: any) => t.assignedToId === currentUser?.id && t.dueDate === dateStr);
  const dayReports = reports.filter((r: any) => r.memberId === currentUser?.id && r.date === dateStr);
  const daySurveys = surveys.filter((s: any) => s.investigatorId === currentUser?.id && s.date === dateStr);
  const empty = dayTasks.length === 0 && dayReports.length === 0 && daySurveys.length === 0;

  return (
    <div className="bg-[#102D45] p-5 rounded-2xl border border-[#C9A84C]/25 space-y-4 shadow-xl">
      <div className="flex justify-between items-center border-b border-white/5 pb-2">
        <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest">Calendrier Opérationnel</h4>
        <span className="px-2 py-0.5 rounded bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-[9px] font-bold">Temps Réel</span>
      </div>

      {/* Month navigation */}
      <div className="flex justify-between items-center gap-2 bg-[#091D2F] p-2 rounded-xl border border-white/5">
        <button type="button" onClick={() => { if (calendarMonth === 0) { setCalendarMonth(11); setCalendarYear(calendarYear - 1); } else setCalendarMonth(calendarMonth - 1); playSystemSound(); }}
          className="py-1 px-3 bg-[#102D45] hover:bg-[#1A426B] rounded-lg text-white font-mono text-[10px] font-bold cursor-pointer">◀</button>
        <div className="flex items-center gap-1.5">
          <select value={calendarMonth} onChange={(e) => { setCalendarMonth(parseInt(e.target.value)); playSystemSound(); }}
            className="bg-[#102D45] text-[#C9A84C] border border-white/15 rounded-lg py-1 px-2.5 text-[11px] font-mono font-bold outline-none cursor-pointer">
            {MONTHS.map((name, idx) => <option key={idx} value={idx}>{name}</option>)}
          </select>
          <select value={calendarYear} onChange={(e) => { setCalendarYear(parseInt(e.target.value)); playSystemSound(); }}
            className="bg-[#102D45] text-white border border-white/15 rounded-lg py-1 px-2 text-[11px] font-mono font-bold outline-none cursor-pointer">
            {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => { if (calendarMonth === 11) { setCalendarMonth(0); setCalendarYear(calendarYear + 1); } else setCalendarMonth(calendarMonth + 1); playSystemSound(); }}
          className="py-1 px-3 bg-[#102D45] hover:bg-[#1A426B] rounded-lg text-white font-mono text-[10px] font-bold cursor-pointer">▶</button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center font-mono text-[9px] uppercase font-bold text-gray-500">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => <div key={d} className="p-1">{d}</div>)}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1 text-center">{days}</div>

      {/* Daily agenda */}
      <div className="bg-[#091D2F] p-4 rounded-xl border border-white/5 space-y-2.5">
        <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
          <span className="w-2 h-2 rounded-full bg-[#C9A84C] animate-pulse"></span>
          <span className="font-heading text-[10px] uppercase font-bold text-white">
            {new Date(selectedCalendarDate).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
          {dayTasks.map((task: any) => (
            <div key={task.id} className="p-2.5 bg-[#102D45] rounded-lg border-l-4 border-amber-500 text-[11px] space-y-1">
              <div className="flex justify-between items-start gap-2">
                <span className="font-bold text-white uppercase">🗓️ {task.title}</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono text-[8px] font-bold uppercase">Mission</span>
              </div>
              <p className="text-gray-300 font-sans leading-relaxed">{task.description}</p>
              <button type="button" onClick={() => handleUpdateTaskStatus(task.id, task.status)}
                className="text-amber-400 hover:text-amber-300 text-[9px] font-mono font-bold">
                Statut: {task.status === 'completed' ? '✓ Terminée' : task.status === 'in_progress' ? '⚡ En cours' : '⊙ À débuter'}
              </button>
            </div>
          ))}
          {dayReports.map((r: any) => (
            <div key={r.id} className="p-2.5 bg-[#0D243A] rounded-lg border-l-4 border-[#1ABB9C] text-[11px] space-y-1">
              <span className="font-bold text-white uppercase">📝 {r.title}</span>
              <p className="text-gray-300 italic text-[10.5px]">« {r.content} »</p>
            </div>
          ))}
          {daySurveys.map((s: any) => (
            <div key={s.id} className="p-2.5 bg-[#0D243A] rounded-lg border-l-4 border-indigo-500 text-[11px] space-y-1">
              <span className="font-bold text-white uppercase">👥 {s.respondentGroup}</span>
              <p className="text-gray-300 italic text-[10.5px]">« {s.opinionText} »</p>
            </div>
          ))}
          {empty && <div className="text-center py-5 text-[11px] text-gray-500 italic">Aucune activité ce jour.</div>}
        </div>
      </div>
    </div>
  );
}
