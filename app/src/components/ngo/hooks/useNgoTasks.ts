import React, { useState } from 'react';
import { NgoMember, NgoTask } from '../../../types';
import { saveNgoTasks, saveNgoReports } from '../../../lib/db';
import { TaskTemplate } from '../types';

export interface UseNgoTasksReturn {
  taskTitle: string; setTaskTitle: (v: string) => void;
  taskDesc: string; setTaskDesc: (v: string) => void;
  taskAssigneeId: string; setTaskAssigneeId: (v: string) => void;
  taskRegion: string; setTaskRegion: (v: string) => void;
  taskDueDate: string; setTaskDueDate: (v: string) => void;
  taskUrgency: 'low' | 'medium' | 'high'; setTaskUrgency: (v: any) => void;
  taskTemplates: TaskTemplate[]; setTaskTemplates: (v: TaskTemplate[]) => void;
  selectedTemplateId: string; setSelectedTemplateId: (v: string) => void;
  saveAsTemplate: boolean; setSaveAsTemplate: (v: boolean) => void;
  newTemplateName: string; setNewTemplateName: (v: string) => void;
  nudgeLimitHour: number; setNudgeLimitHour: (v: number) => void;
  sentNudges: Record<string, string>; setSentNudges: (v: Record<string, string>) => void;
  handleAssignTask: (e: any) => void;
  handleDeleteTask: (taskId: string) => void;
  handleUpdateTaskStatus: (taskId: string, currentStatus: 'todo' | 'in_progress' | 'completed') => void;
  handleSelectTemplate: (templateId: string) => void;
  handleSendNudge: (memberId: string, name: string) => void;
  handleApproveReport: (reportId: string) => void;
}

export function useNgoTasks(
  members: NgoMember[],
  tasks: NgoTask[],
  setTasks: (t: NgoTask[]) => void,
  reports: { id: string; status: string }[],
  setReports: (r: any[]) => void,
  triggerToast: (msg: string) => void,
  addToast: (type: 'error' | 'success' | 'info', title: string, msg?: string) => void,
  playSound: () => void,
): UseNgoTasksReturn {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [taskRegion, setTaskRegion] = useState('Yamoussoukro');
  const [taskDueDate, setTaskDueDate] = useState('2026-06-30');
  const [taskUrgency, setTaskUrgency] = useState<'low' | 'medium' | 'high'>('medium');

  const [taskTemplates, setTaskTemplates] = useState<TaskTemplate[]>(() => {
    try {
      const stored = localStorage.getItem('mfg_task_templates');
      if (stored) return JSON.parse(stored);
    } catch (_) {}
    return [
      { id: 't1', name: '🚲 Distribution Scolaire de Vélos', title: 'Distribution de vélos d\'impact CFAE', description: 'Coordonner la distribution des bicyclettes de transition aux collégiennes et signer le cahier de décharges.', region: 'Bouaké', urgency: 'medium' },
      { id: 't2', name: '⚡ Maintenance Turbine Waterotor', title: 'Inspection technique hydrolienne', description: 'Inspecter les coupleurs d\'étanchéité, enregistrer le rendement en volts de la turbine navale 20kW.', region: 'Grand-Bassam', urgency: 'high' },
      { id: 't3', name: '🌱 Bornage Cadastre agricole FCT', title: 'Vérification et délimitation de parcelles', description: 'Rejoindre le cadastre foncier et cartographier les coordonnées GPS du périmètre maraîcher.', region: 'Gagnoa', urgency: 'low' },
    ];
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  const [nudgeLimitHour, setNudgeLimitHour] = useState(17);
  const [sentNudges, setSentNudges] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('mfg_sent_nudges') || '{}'); } catch (_) { return {}; }
  });

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (!templateId) return;
    const tpl = taskTemplates.find((t) => t.id === templateId);
    if (tpl) {
      setTaskTitle(tpl.title); setTaskDesc(tpl.description);
      setTaskRegion(tpl.region); setTaskUrgency(tpl.urgency);
      triggerToast(`📁 Modèle \"${tpl.name}\" appliqué !`);
      playSound();
    }
  };

  const handleSendNudge = (memberId: string, name: string) => {
    const updated = { ...sentNudges, [memberId]: new Date().toISOString() };
    setSentNudges(updated);
    localStorage.setItem('mfg_sent_nudges', JSON.stringify(updated));
    triggerToast(`⚡ Nudge émis pour ${name} !`);
    playSound();
  };

  const handleAssignTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskAssigneeId) { addToast('error', 'Champ requis', 'Identifiant requis.'); return; }
    const assignee = members.find((m) => m.id === taskAssigneeId);
    if (!assignee) return;

    if (saveAsTemplate && newTemplateName.trim()) {
      const dupe = taskTemplates.some((t) => t.name.toLowerCase() === newTemplateName.trim().toLowerCase());
      if (!dupe) {
        const tpl: TaskTemplate = {
          id: 'temp-' + Math.floor(1000 + Math.random() * 9000),
          name: newTemplateName.trim(), title: taskTitle.trim(),
          description: taskDesc.trim(), region: taskRegion, urgency: taskUrgency,
        };
        const next = [...taskTemplates, tpl];
        setTaskTemplates(next); localStorage.setItem('mfg_task_templates', JSON.stringify(next));
        triggerToast(`💾 Modèle \"${newTemplateName.trim()}\" enregistré !`);
      }
      setSaveAsTemplate(false); setNewTemplateName('');
    }

    const newTask: NgoTask = {
      id: 'TSK-' + Math.floor(1000 + Math.random() * 9000),
      assignedToId: assignee.id, assignedToName: assignee.name,
      title: taskTitle.trim(), description: taskDesc.trim(),
      region: taskRegion, dueDate: taskDueDate, status: 'todo',
      createdDate: new Date().toISOString().split('T')[0], urgency: taskUrgency,
    };
    const next = [newTask, ...tasks];
    saveNgoTasks(next); setTasks(next);
    setTaskTitle(''); setTaskDesc(''); setSelectedTemplateId('');
    triggerToast(`Mission assignée à ${assignee.name} !`);
    playSound();
  };

  const handleDeleteTask = (taskId: string) => {
    const next = tasks.filter((t) => t.id !== taskId);
    saveNgoTasks(next); setTasks(next);
    triggerToast('Mission retirée.');
    playSound();
  };

  const handleUpdateTaskStatus = (taskId: string, currentStatus: 'todo' | 'in_progress' | 'completed') => {
    let nextStatus: 'todo' | 'in_progress' | 'completed' = 'todo';
    if (currentStatus === 'todo') nextStatus = 'in_progress';
    else if (currentStatus === 'in_progress') nextStatus = 'completed';
    else nextStatus = 'todo';
    const next = tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t));
    saveNgoTasks(next); setTasks(next);
    triggerToast('Statut mis à jour !');
  };

  const handleApproveReport = (reportId: string) => {
    const next = reports.map((r: any) => (r.id === reportId ? { ...r, status: 'reviewed' as const } : r));
    saveNgoReports(next);
    setReports(next);
    triggerToast("Rapport approuvé.");
    playSound();
  };

  return {
    taskTitle, setTaskTitle, taskDesc, setTaskDesc,
    taskAssigneeId, setTaskAssigneeId, taskRegion, setTaskRegion,
    taskDueDate, setTaskDueDate, taskUrgency, setTaskUrgency,
    taskTemplates, setTaskTemplates, selectedTemplateId, setSelectedTemplateId,
    saveAsTemplate, setSaveAsTemplate, newTemplateName, setNewTemplateName,
    nudgeLimitHour, setNudgeLimitHour, sentNudges, setSentNudges,
    handleAssignTask, handleDeleteTask, handleUpdateTaskStatus,
    handleSelectTemplate, handleSendNudge, handleApproveReport,
  };
}
