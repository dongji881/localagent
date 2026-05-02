import { create } from 'zustand';
import { agentsApi } from '@/lib/api';
import { Agent, CreateAgentRequest, UpdateAgentRequest } from '@localagent/shared';
import toast from 'react-hot-toast';

interface AgentState {
  agents: Agent[];
  currentAgent: Agent | null;
  isLoading: boolean;
  error: string | null;
  
  fetchAgents: () => Promise<void>;
  fetchAgent: (id: string) => Promise<void>;
  createAgent: (data: CreateAgentRequest) => Promise<void>;
  updateAgent: (id: string, data: UpdateAgentRequest) => Promise<void>;
  deleteAgent: (id: string) => Promise<void>;
  setCurrentAgent: (agent: Agent | null) => void;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: [],
  currentAgent: null,
  isLoading: false,
  error: null,
  
  fetchAgents: async () => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await agentsApi.getAll();
      set({ agents: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('获取智能体列表失败');
    }
  },
  
  fetchAgent: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await agentsApi.getById(id);
      set({ currentAgent: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('获取智能体详情失败');
    }
  },
  
  createAgent: async (data: CreateAgentRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await agentsApi.create(data);
      set((state) => ({
        agents: [response.data, ...state.agents],
        isLoading: false,
      }));
      toast.success('智能体创建成功');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('创建智能体失败');
      throw error;
    }
  },
  
  updateAgent: async (id: string, data: UpdateAgentRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await agentsApi.update(id, data);
      set((state) => ({
        agents: state.agents.map((a) => (a.id === id ? response.data : a)),
        currentAgent: response.data,
        isLoading: false,
      }));
      toast.success('智能体更新成功');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('更新智能体失败');
      throw error;
    }
  },
  
  deleteAgent: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await agentsApi.delete(id);
      set((state) => ({
        agents: state.agents.filter((a) => a.id !== id),
        isLoading: false,
      }));
      toast.success('智能体已删除');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('删除智能体失败');
      throw error;
    }
  },
  
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
}));