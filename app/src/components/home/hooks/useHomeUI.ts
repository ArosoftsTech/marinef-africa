import { useState } from 'react';
import { OFFICIAL_PROJECTS } from '../../../data/mockData';
import { Project } from '../../../types';

export interface UseHomeUIReturn {
  projectThemeFilter: string;
  setProjectThemeFilter: (v: string) => void;
  quickActionsOpen: boolean;
  setQuickActionsOpen: (v: boolean) => void;
  selectedAxe: number | null;
  setSelectedAxe: (v: number | null) => void;
  filteredProjects: Project[];
}

export function useHomeUI(): UseHomeUIReturn {
  const [projectThemeFilter, setProjectThemeFilter] = useState<string>('all');
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [selectedAxe, setSelectedAxe] = useState<number | null>(null);

  const filteredProjects = OFFICIAL_PROJECTS.filter(p => projectThemeFilter === 'all' || p.category.toLowerCase() === projectThemeFilter.toLowerCase());

  return {
    projectThemeFilter, setProjectThemeFilter,
    quickActionsOpen, setQuickActionsOpen,
    selectedAxe, setSelectedAxe,
    filteredProjects,
  };
}
