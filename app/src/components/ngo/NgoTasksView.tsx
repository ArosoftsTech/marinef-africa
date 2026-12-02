
interface NgoTasksViewProps {
  tasks: any[];
  currentUser: any;
  handleUpdateTaskStatus: (taskId: string, status: 'todo' | 'in_progress' | 'completed') => void;
}

export default function NgoTasksView(props: NgoTasksViewProps) {
  const { tasks, currentUser, handleUpdateTaskStatus } = props;
  const myTasks = tasks.filter((t: any) => t.assignedToId === currentUser?.id);

  return (
    <div className="space-y-6 text-left animate-in fade-in duration-300">
      <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5">
        <h4 className="font-heading uppercase text-xs font-bold text-white tracking-widest mb-2">Suivi de vos missions</h4>
        <p className="text-gray-300 text-xs leading-normal">
          Consultez vos ordres de mission assignés par l'administrateur ou les dirigeants régionaux d'Abidjan.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myTasks.map((task: any) => (
          <div key={task.id} className="bg-[#102D45] p-5 rounded-xl border border-white/5 relative flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="font-mono text-[9px] uppercase text-gray-400 block">ID: {task.id}</span>
                <span className={`px-2 py-0.5 rounded-full font-mono text-[8px] uppercase tracking-wider font-bold ${
                  task.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' :
                  task.status === 'in_progress' ? 'bg-[#C9A84C]/15 text-[#C9A84C]' : 'bg-rose-500/15 text-rose-400'
                }`}>
                  {task.status === 'completed' ? 'Terminée' : task.status === 'in_progress' ? 'En cours' : 'À faire'}
                </span>
              </div>
              <h4 className="font-heading text-sm text-[#E8D5A3] font-bold uppercase leading-snug">{task.title}</h4>
              <p className="text-gray-300 text-xs mt-2 font-sans leading-relaxed">{task.description}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="flex flex-wrap gap-2 justify-between items-center text-[10px] font-mono text-gray-500">
                <span>📍 {task.region}</span>
                <span>🔔 {task.dueDate}</span>
              </div>
              <button onClick={() => handleUpdateTaskStatus(task.id, task.status)}
                className="w-full mt-3 py-1.5 bg-[#0D243A] hover:bg-[#112E48] text-gray-300 font-mono text-[9px] uppercase font-bold rounded tracking-wide border border-white/10 transition-colors cursor-pointer text-center">
                {task.status === 'todo' ? '✓ Démarrer' : task.status === 'in_progress' ? '✓ Terminer' : '✓ Réouvrir'}
              </button>
            </div>
          </div>
        ))}
        {myTasks.length === 0 && (
          <div className="p-12 md:col-span-2 bg-[#102D45] rounded-xl border border-white/5 text-center text-gray-500 italic text-xs">
            Aucune mission assignée.
          </div>
        )}
      </div>
    </div>
  );
}
