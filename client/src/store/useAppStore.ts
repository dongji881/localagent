import { create } from 'zustand';

interface AppState {
  sidebarCollapsed: boolean;
  currentAgentId: string | null;
  currentWorkflowId: string | null;
  currentConversationId: string | null;
  isLoading: boolean;
  error: string | null;
  
  toggleSidebar: () => void;
  setCurrentAgentId: (id: string | null) => void;
  setCurrentWorkflowId: (id: string | null) => void;
  setCurrentConversationId: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  currentAgentId: null,
  currentWorkflowId: null,
  currentConversationId: null,
  isLoading: false,
  error: null,
  
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setCurrentAgentId: (id) => set({ currentAgentId: id }),
  setCurrentWorkflowId: (id) => set({ currentWorkflowId: id }),
  setCurrentConversationId: (id) => set({ currentConversationId: id }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));