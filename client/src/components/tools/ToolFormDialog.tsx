'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { TOOL_TYPES } from '@/lib/constants';
import { Loader2 } from 'lucide-react';
import type { Tool, ToolType } from '@localagent/shared';

interface ToolFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tool?: Tool | null;
  onSubmit: (data: any) => Promise<void>;
}

export function ToolFormDialog({ open, onOpenChange, tool, onSubmit }: ToolFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'filesystem' as ToolType,
    enabled: true,
    allowedPaths: '',
    allowWrite: false,
    allowDelete: false,
    allowedCommands: '',
    workingDirectory: '',
    timeout: 30000,
    sandbox: true,
    enableScreenshot: false,
    enableJavaScript: false,
    scriptPath: '',
  });

  useEffect(() => {
    if (tool) {
      const cfg = tool.config || {};
      setForm({
        name: tool.name,
        description: tool.description || '',
        type: tool.type,
        enabled: tool.status === 'active',
        allowedPaths: cfg.filesystem?.allowedPaths?.join(', ') || '',
        allowWrite: cfg.filesystem?.allowWrite || false,
        allowDelete: cfg.filesystem?.allowDelete || false,
        allowedCommands: cfg.terminal?.allowedCommands?.join(', ') || '',
        workingDirectory: cfg.terminal?.workingDirectory || '',
        timeout: cfg.terminal?.timeout || 30000,
        sandbox: cfg.terminal?.sandbox !== false,
        enableScreenshot: cfg.browser?.enableScreenshot || false,
        enableJavaScript: cfg.browser?.enableJavaScript || false,
        scriptPath: cfg.custom?.scriptPath || '',
      });
    } else {
      setForm({
        name: '',
        description: '',
        type: 'filesystem',
        enabled: true,
        allowedPaths: '',
        allowWrite: false,
        allowDelete: false,
        allowedCommands: '',
        workingDirectory: '',
        timeout: 30000,
        sandbox: true,
        enableScreenshot: false,
        enableJavaScript: false,
        scriptPath: '',
      });
    }
  }, [tool, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;

    const config: Record<string, any> = {};
    if (form.type === 'filesystem') {
      config.filesystem = {
        allowedPaths: form.allowedPaths.split(',').map((p) => p.trim()).filter(Boolean),
        allowWrite: form.allowWrite,
        allowDelete: form.allowDelete,
      };
    } else if (form.type === 'terminal') {
      config.terminal = {
        allowedCommands: form.allowedCommands.split(',').map((c) => c.trim()).filter(Boolean),
        workingDirectory: form.workingDirectory,
        timeout: form.timeout,
        sandbox: form.sandbox,
      };
    } else if (form.type === 'browser') {
      config.browser = {
        enableScreenshot: form.enableScreenshot,
        enableJavaScript: form.enableJavaScript,
      };
    } else if (form.type === 'custom') {
      config.custom = {
        scriptPath: form.scriptPath,
      };
    }

    setLoading(true);
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        type: form.type,
        status: form.enabled ? 'active' : 'inactive',
        config,
        permission: {
          requireConfirmation: false,
          allowedOperations: [],
        },
        version: '1.0.0',
      });
      onOpenChange(false);
    } catch (error) {
      // 错误由 store 处理
    } finally {
      setLoading(false);
    }
  };

  const renderTypeConfig = () => {
    switch (form.type) {
      case 'filesystem':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">允许访问的路径</label>
              <Input
                value={form.allowedPaths}
                onChange={(e) => setForm({ ...form, allowedPaths: e.target.value })}
                placeholder="/home/user/documents, /tmp"
              />
              <p className="text-xs text-muted-foreground">多个路径用逗号分隔</p>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.allowWrite}
                  onChange={(e) => setForm({ ...form, allowWrite: e.target.checked })}
                  className="rounded"
                />
                允许写入
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.allowDelete}
                  onChange={(e) => setForm({ ...form, allowDelete: e.target.checked })}
                  className="rounded"
                />
                允许删除
              </label>
            </div>
          </div>
        );
      case 'terminal':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">允许执行的命令</label>
              <Input
                value={form.allowedCommands}
                onChange={(e) => setForm({ ...form, allowedCommands: e.target.value })}
                placeholder="ls, cat, node, python"
              />
              <p className="text-xs text-muted-foreground">多个命令用逗号分隔，留空表示不限制</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">工作目录</label>
              <Input
                value={form.workingDirectory}
                onChange={(e) => setForm({ ...form, workingDirectory: e.target.value })}
                placeholder="/home/user/projects"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">超时时间 (毫秒)</label>
              <Input
                type="number"
                value={form.timeout}
                onChange={(e) => setForm({ ...form, timeout: parseInt(e.target.value) || 30000 })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.sandbox}
                onChange={(e) => setForm({ ...form, sandbox: e.target.checked })}
                className="rounded"
              />
              沙箱隔离执行
            </label>
          </div>
        );
      case 'browser':
        return (
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.enableScreenshot}
                onChange={(e) => setForm({ ...form, enableScreenshot: e.target.checked })}
                className="rounded"
              />
              启用截图功能
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.enableJavaScript}
                onChange={(e) => setForm({ ...form, enableJavaScript: e.target.checked })}
                className="rounded"
              />
              启用 JavaScript
            </label>
          </div>
        );
      case 'custom':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">工具脚本路径</label>
              <Input
                value={form.scriptPath}
                onChange={(e) => setForm({ ...form, scriptPath: e.target.value })}
                placeholder="/path/to/your/tool.ts"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{tool ? '编辑工具' : '添加工具'}</DialogTitle>
          <DialogDescription>
            {tool ? '修改工具配置参数' : '配置一个新的集成工具'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4">
          <Tabs defaultValue="basic">
            <TabsList className="w-full">
              <TabsTrigger value="basic">基本信息</TabsTrigger>
              <TabsTrigger value="config">工具配置</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">名称 *</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="例如：项目文件管理"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">工具类型</label>
                <Select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as ToolType })}
                  options={TOOL_TYPES.map((t) => ({ value: t.id, label: t.name }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">描述</label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="简要描述工具的功能"
                  rows={3}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="rounded"
                />
                启用工具
              </label>
            </TabsContent>

            <TabsContent value="config" className="space-y-4 mt-4">
              {renderTypeConfig()}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit" disabled={loading || !form.name}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {tool ? '保存修改' : '添加工具'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
