import { create } from 'zustand';
import { toolsApi } from '@/lib/api';
import { Tool } from '@localagent/shared';
import toast from 'react-hot-toast';

interface ToolState {
  tools: Tool[];
  isLoading: boolean;
  error: string | null;
  fetchTools: () => Promise<void>;
  createTool: (data: any) => Promise<void>;
  updateTool: (id: string, data: any) => Promise<void>;
  deleteTool: (id: string) => Promise<void>;
  executeTool: (id: string, data: any) => Promise<any>;
}

export const useToolStore = create<ToolState>((set) => ({
  tools: [],
  isLoading: false,
  error: null,
  fetchTools: async () => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await toolsApi.getAll();
      set({ tools: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('获取工具列表失败');
    }
  },
  createTool: async (data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await toolsApi.create(data);
      set((state) => ({
        tools: [response.data, ...state.tools],
        isLoading: false,
      }));
      toast.success('工具创建成功');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('创建工具失败');
      throw error;
    }
  },
  updateTool: async (id: string, data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await toolsApi.update(id, data);
      set((state) => ({
        tools: state.tools.map((t) => (t.id === id ? response.data : t)),
        isLoading: false,
      }));
      toast.success('工具更新成功');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('更新工具失败');
      throw error;
    }
  },
  deleteTool: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await toolsApi.delete(id);
      set((state) => ({
        tools: state.tools.filter((t) => t.id !== id),
        isLoading: false,
      }));
      toast.success('工具已删除');
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('删除工具失败');
      throw error;
    }
  },
  executeTool: async (id: string, data: any) => {
    try {
      const response: any = await toolsApi.execute(id, data);
      return response.data;
    } catch (error: any) {
      toast.error('执行工具失败');
      throw error;
    }
  },
}));