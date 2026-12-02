import { useState } from 'react';
import { Save, X, Plus, Trash2 } from 'lucide-react';
import type { DiplomaticEntity } from '../../types';

interface EntityEditorProps {
  entity: DiplomaticEntity;
  onSave: (updates: Partial<DiplomaticEntity>) => void;
  onCancel: () => void;
  onAddActivity: (activity: string) => void;
  onDeleteActivity: (index: number) => void;
  onAddAchievement: (achievement: string) => void;
  onDeleteAchievement: (index: number) => void;
}

export default function EntityEditor({
  entity,
  onSave,
  onCancel,
  onAddActivity,
  onDeleteActivity,
  onAddAchievement,
  onDeleteAchievement,
}: EntityEditorProps) {
  const [form, setForm] = useState<Partial<DiplomaticEntity>>({ ...entity });
  const [newActivity, setNewActivity] = useState('');
  const [newAchievement, setNewAchievement] = useState('');

  const handleChange = (field: keyof DiplomaticEntity, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#0D2B45] rounded-2xl border border-[#C9A84C]/40 p-6 space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-[#C9A84C]/20 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-widest">Mode Édition — {entity.acronym}</span>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-[#C9A84C] text-[#0D2B45] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#E8D5A3] transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Enregistrer</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-white/10 text-gray-300 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-white/20 transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Annuler</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-white">
        <div className="md:col-span-2">
          <label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1.5 font-bold">Nom de l'entité</label>
          <input
            value={form.name || ''}
            onChange={e => handleChange('name', e.target.value)}
            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1.5 font-bold">Acronyme</label>
          <input
            value={form.acronym || ''}
            onChange={e => handleChange('acronym', e.target.value)}
            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1.5 font-bold">Description courte</label>
          <input
            value={form.description || ''}
            onChange={e => handleChange('description', e.target.value)}
            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C]"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1.5 font-bold">Détails</label>
          <textarea
            value={form.details || ''}
            onChange={e => handleChange('details', e.target.value)}
            rows={3}
            className="w-full bg-[#1A4A6B] text-white border border-[#C9A84C]/25 rounded-lg py-2.5 px-3 text-xs outline-none focus:border-[#C9A84C] resize-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#1A4A6B]/50 rounded-xl p-4 border border-[#C9A84C]/15">
          <h4 className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-wider mb-3 flex items-center gap-1.5">
            <span>Activités de Souveraineté</span>
            <span className="text-gray-500">({entity.activities.length})</span>
          </h4>
          <div className="space-y-2 mb-3">
            {(form.activities || []).map((act, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-200 bg-[#0D2B45]/60 p-2 rounded-lg group">
                <span className="flex-1">{act}</span>
                <button
                  type="button"
                  onClick={() => onDeleteActivity(i)}
                  className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all cursor-pointer p-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nouvelle activité..."
              value={newActivity}
              onChange={e => setNewActivity(e.target.value)}
              className="flex-1 bg-[#0D2B45] text-white border border-[#C9A84C]/25 rounded-lg py-1.5 px-2.5 text-[11px] outline-none focus:border-[#C9A84C] placeholder-gray-500"
            />
            <button
              type="button"
              onClick={() => { onAddActivity(newActivity); setNewActivity(''); }}
              className="px-3 py-1.5 bg-[#C9A84C]/20 text-[#C9A84C] rounded-lg hover:bg-[#C9A84C]/30 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-[#1A4A6B]/50 rounded-xl p-4 border border-[#C9A84C]/15">
          <h4 className="text-[#C9A84C] font-mono text-[10px] uppercase font-bold tracking-wider mb-3 flex items-center gap-1.5">
            <span>Réalisations Clés</span>
            <span className="text-gray-500">({entity.achievements.length})</span>
          </h4>
          <div className="space-y-2 mb-3">
            {(form.achievements || []).map((ach, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-200 bg-[#0D2B45]/60 p-2 rounded-lg group">
                <span className="flex-1">{ach}</span>
                <button
                  type="button"
                  onClick={() => onDeleteAchievement(i)}
                  className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all cursor-pointer p-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nouvelle réalisation..."
              value={newAchievement}
              onChange={e => setNewAchievement(e.target.value)}
              className="flex-1 bg-[#0D2B45] text-white border border-[#C9A84C]/25 rounded-lg py-1.5 px-2.5 text-[11px] outline-none focus:border-[#C9A84C] placeholder-gray-500"
            />
            <button
              type="button"
              onClick={() => { onAddAchievement(newAchievement); setNewAchievement(''); }}
              className="px-3 py-1.5 bg-[#C9A84C]/20 text-[#C9A84C] rounded-lg hover:bg-[#C9A84C]/30 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
