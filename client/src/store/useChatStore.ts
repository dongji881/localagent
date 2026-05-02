import { create } from 'zustand';
import { chatApi } from '@/lib/api';
import { Conversation, ChatMessage } from '@localagent/shared';
import toast from 'react-hot-toast';

interface ChatState {
  conversations: Conversation[];
  currentConversation: (Conversation & { messages?: ChatMessage[] }) | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  isLoading: boolean;
  error: string | null;
  
  fetchConversations: () => Promise<void>;
  fetchConversation: (id: string) => Promise<void>;
  createConversation: (agentId: string, title?: string) => Promise<string>;
  deleteConversation: (id: string) => Promise<void>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  setCurrentConversation: (conversation: (Conversation & { messages?: ChatMessage[] }) | null) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  isStreaming: false,
  isLoading: false,
  error: null,
  
  fetchConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await chatApi.getConversations();
      set({ conversations: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  fetchConversation: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await chatApi.getConversation(id);
      set({
        currentConversation: response.data,
        messages: response.data.messages || [],
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  createConversation: async (agentId: string, title?: string) => {
    set({ isLoading: true, error: null });
    try {
      const response: any = await chatApi.createConversation({
        agentId,
        title: title || '新对话',
      });
      const newConversation = response.data;
      set((state) => ({
        conversations: [newConversation, ...state.conversations],
        currentConversation: newConversation,
        messages: [],
        isLoading: false,
      }));
      return newConversation.id;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      toast.error('创建会话失败');
      throw error;
    }
  },
  
  deleteConversation: async (id: string) => {
    try {
      await chatApi.deleteConversation(id);
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
      }));
      toast.success('会话已删除');
    } catch (error: any) {
      toast.error('删除会话失败');
    }
  },
  
  sendMessage: async (conversationId: string, content: string) => {
    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      conversationId,
      role: 'user',
      content,
      status: 'sent',
      createdAt: new Date(),
    };
    
    const assistantMessage: ChatMessage = {
      id: `temp-assistant-${Date.now()}`,
      conversationId,
      role: 'assistant',
      content: '',
      status: 'loading',
      createdAt: new Date(),
    };
    
    set((state) => ({
      messages: [...state.messages, userMessage, assistantMessage],
      isStreaming: true,
    }));
    
    try {
      await chatApi.sendMessage(
        { conversationId, content },
        (chunk: string) => {
          set((state) => {
            const messages = [...state.messages];
            const lastMessage = messages[messages.length - 1];
            if (lastMessage && lastMessage.role === 'assistant') {
              lastMessage.content += chunk;
              lastMessage.status = 'loading';
            }
            return { messages };
          });
        },
        (id: string) => {
          set((state) => {
            const messages = [...state.messages];
            const lastMessage = messages[messages.length - 1];
            if (lastMessage && lastMessage.role === 'assistant') {
              lastMessage.id = id;
              lastMessage.status = 'sent';
            }
            return { messages, isStreaming: false };
          });
        }
      );
    } catch (error: any) {
      set((state) => {
        const messages = [...state.messages];
        const lastMessage = messages[messages.length - 1];
        if (lastMessage && lastMessage.role === 'assistant') {
          lastMessage.content = '抱歉，发送消息时出现错误。';
          lastMessage.status = 'error';
        }
        return { messages, isStreaming: false, error: error.message };
      });
      toast.error('发送消息失败');
    }
  },
  
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  clearMessages: () => set({ messages: [] }),
}));