'use client';

import React, { useEffect, useState } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { useAgentStore } from '@/store/useAgentStore';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Plus, MessageSquare, Bot, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function ChatPage() {
  const { conversations, currentConversation, fetchConversations, setCurrentConversation, deleteConversation, createConversation } = useChatStore();
  const { agents, fetchAgents } = useAgentStore();
  const [showAgentSelect, setShowAgentSelect] = useState(false);

  useEffect(() => {
    fetchConversations();
    fetchAgents();
  }, []);

  const handleNewChat = () => {
    if (agents.length === 0) return;
    setShowAgentSelect(true);
  };

  const handleSelectAgent = async (agentId: string) => {
    setShowAgentSelect(false);
    const agent = agents.find((a) => a.id === agentId);
    const conversationId = await createConversation(agentId, agent ? `${agent.name} - 新对话` : '新对话');
    const conv = useChatStore.getState().conversations.find((c) => c.id === conversationId);
    if (conv) {
      setCurrentConversation(conv);
    }
  };

  return (
    <div className="flex h-full">
      <div className="w-64 border-r border-border p-4 flex flex-col">
        <Button onClick={handleNewChat} className="w-full mb-4" disabled={agents.length === 0}>
          <Plus className="h-4 w-4 mr-2" />
          新对话
        </Button>

        <div className="flex-1 overflow-y-auto space-y-1">
          {conversations.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">暂无对话</p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-center gap-2 p-3 rounded-lg cursor-pointer hover:bg-muted transition-colors ${
                currentConversation?.id === conv.id ? 'bg-muted' : ''
              }`}
              onClick={() => setCurrentConversation(conv)}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <span className="text-sm truncate block">{conv.title}</span>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(conv.updatedAt)}
                </span>
              </div>
              <button
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                  if (currentConversation?.id === conv.id) {
                    setCurrentConversation(null);
                  }
                }}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1">
        {agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Bot className="h-12 w-12 mb-4" />
            <p className="text-lg font-medium">暂无智能体</p>
            <p className="text-sm">请先创建一个智能体开始对话</p>
          </div>
        ) : !currentConversation ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <MessageSquare className="h-12 w-12 mb-4" />
            <p className="text-lg font-medium">选择或创建对话</p>
            <p className="text-sm">从左侧列表选择对话，或创建新对话</p>
          </div>
        ) : (
          <ChatInterface agentId={currentConversation.agentId} />
        )}
      </div>

      <Dialog open={showAgentSelect} onOpenChange={setShowAgentSelect}>
        <DialogContent onClose={() => setShowAgentSelect(false)}>
          <DialogHeader>
            <DialogTitle>选择智能体</DialogTitle>
            <DialogDescription>选择一个智能体开始新对话</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 mt-4 max-h-80 overflow-y-auto">
            {agents.filter((a) => a.status === 'active').map((agent) => (
              <div
                key={agent.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent cursor-pointer transition-colors"
                onClick={() => handleSelectAgent(agent.id)}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{agent.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{agent.role}</p>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}