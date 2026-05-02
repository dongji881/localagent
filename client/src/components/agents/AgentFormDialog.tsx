'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { AI_MODELS } from '@/lib/constants';
import { Loader2 } from 'lucide-react';
import type { Agent, CreateAgentRequest } from '@localagent/shared';

interface AgentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agent?: Agent | null;
  onSubmit: (data: CreateAgentRequest) => Promise<void>;
}

export function AgentFormDialog({ open, onOpenChange, agent, onSubmit }: AgentFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    role: '',
    systemPrompt: '',
    model: 'deepseek-v3',
    temperature: 0.7,
    maxTokens: 4096,
    tags: '',
  });

  useEffect(() => {
    if (agent) {
      setForm({
        name: agent.name,
        description: agent.description,
        role: agent.role,
        systemPrompt: agent.config.systemPrompt,
        model: agent.config.model,
        temperature: agent.config.temperature,
        maxTokens: agent.config.maxTokens,
        tags: agent.tags.join(', '),
      });
    } else {
      setForm({
        name: '',
        description: '',
        role: '',
        systemPrompt: '',
        model: 'deepseek-v3',
        temperature: 0.7,
        maxTokens: 4096,
        tags: '',
      });
    }
  }, [agent, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.role) return;

    setLoading(true);
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        role: form.role,
        config: {
          systemPrompt: form.systemPrompt,
          model: form.model,
          temperature: form.temperature,
          maxTokens: form.maxTokens,
          enableTools: true,
          toolIds: [],
          enableMemory: true,
          memoryWindowSize: 10,
        },
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      onOpenChange(false);
    } catch (error) {
      // 错误由 store 处理
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{agent ? '编辑智能体' : '创建智能体'}</DialogTitle>
          <DialogDescription>
            {agent ? '修改智能体的配置和参数' : '配置一个新的AI智能体助手'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4">
          <Tabs defaultValue="basic">
            <TabsList className="w-full">
              <TabsTrigger value="basic">基本信息</TabsTrigger>
              <TabsTrigger value="prompt">提示词</TabsTrigger>
              <TabsTrigger value="config">模型配置</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">名称 *</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="例如：代码助手"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">角色 *</label>
                <Input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="例如：你是一个专业的软件工程师"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">描述</label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="简要描述这个智能体的功能"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">标签</label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="用逗号分隔，例如：编程, TypeScript, 调试"
                />
              </div>
            </TabsContent>

            <TabsContent value="prompt" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">系统提示词</label>
                <Textarea
                  value={form.systemPrompt}
                  onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
                  placeholder="定义智能体的行为规则、知识范围和回复风格..."
                  rows={10}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  系统提示词决定了智能体的角色定位、行为方式和回复风格
                </p>
              </div>
            </TabsContent>

            <TabsContent value="config" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">AI 模型</label>
                <Select
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  options={AI_MODELS.map((m) => ({ value: m.id, label: m.name }))}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">温度 (Temperature)</label>
                  <span className="text-sm text-muted-foreground">{form.temperature}</span>
                </div>
                <Slider
                  value={[form.temperature]}
                  onValueChange={([v]) => setForm({ ...form, temperature: v })}
                  min={0}
                  max={2}
                  step={0.1}
                />
                <p className="text-xs text-muted-foreground">
                  较低的值使输出更确定，较高的值使输出更随机和创造
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">最大 Token 数</label>
                  <span className="text-sm text-muted-foreground">{form.maxTokens}</span>
                </div>
                <Slider
                  value={[form.maxTokens]}
                  onValueChange={([v]) => setForm({ ...form, maxTokens: v })}
                  min={256}
                  max={32768}
                  step={256}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit" disabled={loading || !form.name || !form.role}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {agent ? '保存修改' : '创建智能体'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}