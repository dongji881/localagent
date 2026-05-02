import { create } from 'zustand';
import { workflowsApi } from '@/lib/api';
import { Workflow } from '@localagent/shared';
import toast from 'react-hot-toast';

interface WorkflowState {
  workflows: Workflow[];
  currentWorkflow: Workflow | null;
  isLoading: boolean;
  error: string | null;
  fetchWorkflows: () => Promise<void>;
  fetchWorkflow: (id: string) => Promise<void>;
  createWorkflow: (data: any) => Promise<any>;
  updateWorkflow: (id: string, data: any) => Promise<void>;
  deleteWorkflow: (id: string) => Promise<void>;
  setCurrentWorkflow: (workflow: Workflow | null) => void;
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflows: [],
  currentWorkflow: null,
  isLoading: false,
  error: null,
  fetchWorkflows: async () => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await workflowsApi.getAll();
      set({ workflows: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('获取工作流列表失败');
    }
  },
  fetchWorkflow: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await workflowsApi.getById(id);
      set({ currentWorkflow: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('获取工作流详情失败');
    }
  },
  createWorkflow: async (data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await workflowsApi.create(data);
      set((state) => ({
        workflows: [response.data, ...state.workflows],
        isLoading: false,
      }));
      toast.success('工作流创建成功');
      return response.data;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('创建工作流失败');
      throw error;
    }
  },
  updateWorkflow: async (id: string, data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await workflowsApi.update(id, data);
      set((state) => ({
        workflows: state.workflows.map((w) => (w.id === id ? response.data : w)),
        currentWorkflow: response.data,
        isLoading: false,
      }));
      toast.success('工作流更新成功');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('更新工作流失败');
      throw error;
    }
  },
  deleteWorkflow: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await workflowsApi.delete(id);
      set((state) => ({
        workflows: state.workflows.filter((w) => w.id !== id),
        isLoading: false,
      }));
      toast.success('工作流已删除');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('删除工作流失败');
      throw error;
    }
  },
  setCurrentWorkflow: (workflow) => set({ currentWorkflow: workflow }),
}));