import { useState } from 'react';
import { Edit3, History, Plus, Trash2, Save, X } from 'lucide-react';
import { useDiplomaticEdit } from '../../hooks/useDiplomaticEdit';
import { getEntityEditHistory } from '../../lib/db';
import type { EntityEditLog } from '../../types';

interface DiplomaticEntityManagerProps {
  editorName?: string;
}

export default function DiplomaticEntityManager({ editorName }: DiplomaticEntityManagerProps) {
  const {
    entities, editingSlug, editForm,
    startEditing, cancelEditing, handleFieldChange, saveEntity,
    addActivity, addAchievement, deleteActivity, deleteAchievement,
  } = useDiplomaticEdit(editorName);

  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<EntityEditLog[]>(() => getEntityEditHistory());
  const [newActivity, setNewActivity] = useState('');
  const [newAchievement, setNewAchievement] = useState('');

  const refreshHistory = () => setHistory(getEntityEditHistory());

  if (entities.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
        <p className="text-gray-400 text-xs font-sans">Aucune entité diplomatique trouvée.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg font-bold text-[#0D2B45] uppercase tracking-wider flex items-center gap-2">
          <Edit3 className="w-5 h-5 text-[#C9A84C]" />
          <span>Gestion des Entités Souveraines</span>
        </h3>
        <button
          onClick={() => { setShowHistory(!showHistory); if (!showHistory) refreshHistory(); }}
          className="px-4 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          <span>{showHistory ? 'Masquer l\'historique' : 'Historique'}</span>
        </button>
      </div>

      {showHistory && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm max-h-64 overflow-y-auto">
          <h4 className="font-mono text-[10px] uppercase text-gray-400 font-bold tracking-wider mb-3">Historique des modifications</h4>
          {history.length === 0 ? (
            <p className="text-gray-400 text-xs text-center py-4">Aucune modification enregistrée.</p>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 20).map(entry => (
                <div key={entry.id} className="text-[11px] text-gray-600 bg-slate-50 rounded-lg p-2.5 border border-gray-100">
                  <span className="font-semibold text-[#0D2B45]">{entry.entitySlug}</span>
                  {' — '}{entry.fieldName} modifié par <span className="font-medium">{entry.editedByName}</span>
                  <span className="text-gray-400 ml-2 font-mono">{new Date(entry.editedAt).toLocaleDateString('fr-FR')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {entities.sort((a, b) => a.sortOrder - b.sortOrder).map(entity => {
          const isEditing = editingSlug === entity.slug;
          return (
            <div key={entity.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="bg-[#0D2B45] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded bg-[#C9A84C] text-[#0D2B45] flex items-center justify-center font-heading font-bold text-xs uppercase">{entity.acronym}</span>
                  <span className="font-heading text-sm text-white uppercase tracking-wide font-semibold">{entity.name}</span>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => startEditing(entity.slug)}
                    className="px-3 py-1.5 bg-[#C9A84C]/20 text-[#C9A84C] rounded-lg font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-[#C9A84C]/30 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Modifier</span>
                  </button>
                )}
              </div>
              <div className="p-4 text-left">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Nom</label>
                        <input value={editForm.name || ''} onChange={e => handleFieldChange('name', e.target.value)}
                          className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Description</label>
                        <input value={editForm.description || ''} onChange={e => handleFieldChange('description', e.target.value)}
                          className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1.5 font-bold">Détails</label>
                        <textarea value={editForm.details || ''} onChange={e => handleFieldChange('details', e.target.value)}
                          rows={2} className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 text-xs outline-none focus:border-[#C9A84C] resize-none" />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end border-t border-gray-100 pt-3">
                      <button onClick={() => { saveEntity(entity.slug, editorName); refreshHistory(); }}
                        className="px-4 py-2 bg-[#0D2B45] text-[#C9A84C] rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#1A4A6B] transition-all cursor-pointer">
                        <Save className="w-3.5 h-3.5" />
                        <span>Enregistrer</span>
                      </button>
                      <button onClick={cancelEditing}
                        className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-gray-200 transition-all cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                        <span>Annuler</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-gray-400 font-bold">Activités ({entity.activities.length})</span>
                      <ul className="mt-2 space-y-1">
                        {entity.activities.map((act, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                            <span className="text-[#C9A84C] mt-0.5">★</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-gray-400 font-bold">Réalisations ({entity.achievements.length})</span>
                      <ul className="mt-2 space-y-1">
                        {entity.achievements.map((ach, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                            <span className="text-emerald-500 mt-0.5">✔</span>
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
