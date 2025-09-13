import { create } from 'zustand';
import { Issue, Report } from './api';

interface ProjectStore {
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  issues: Issue[];
  setIssues: (issues: Issue[]) => void;
  report: Report | null;
  setReport: (report: Report) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useProjectStore = create<ProjectStore>((set) => ({
  selectedProject: '',
  setSelectedProject: (project) => set({ selectedProject: project }),
  issues: [],
  setIssues: (issues) => set({ issues }),
  report: null,
  setReport: (report) => set({ report }),
  loading: false,
  setLoading: (loading) => set({ loading }),
}));