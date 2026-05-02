'use client';

import React, { useEffect, useState } from 'react';
import { useToolStore } from '@/store/useToolStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wrench, Plus, Edit, Trash2, FolderOpen, Terminal, Globe, Mail, Calendar, Puzzle, Loader2 } from 'lucide-react';
import { ToolFormDialog } from '@/components/tools/ToolFormDialog';
import type { Tool } from '@localagent/shared';

const toolTypeIcons: Record<string, any> = {
  filesystem: FolderOpen,
  terminal: Terminal,
  browser: Globe,
  email: Mail,
  calendar: Calendar,
  custom: Puzzle,
};

const toolTypeNames: Record<string, string> = {
  filesystem: '文件系统',
  terminal: '终端',
  browser: '浏览器',
  email: '邮件',
  calendar: '日历',
  custom: '自定义',
};

export default function ToolsPage() {
  const { tools, fetchTools, createTool, updateTool, deleteTool, executeTool } = useToolStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<Tool | null>(null);
  const [testingToolId, setTestingToolId] = useState<string | null>(null);

  useEffect(() => {
    fetchTools();
  }, []);

  const handleCreate = () => {
    setEditingTool(null);
    setDialogOpen(true);
  };

  const handleEdit = (tool: Tool) => {
    setEditingTool(tool);
    setDialogOpen(true);
  };

  const handleSubmit = async (data: any) => {
    if (editingTool) {
      await updateTool(editingTool.id, data);
    } else {
      await createTool(data);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个工具吗？')) {
      await deleteTool(id);
    }
  };

  const handleTest = async (tool: Tool) => {
    setTestingToolId(tool.id);
    try {
      await executeTool(tool.id, { operation: 'test', params: {} });
    } finally {
      setTestingToolId(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">工具</h1>
          <p className="text-muted-foreground mt-1">
            管理和配置可用工具
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          添加工具
        </Button>
      </div>

      {tools.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wrench className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">暂无工具</p>
            <p className="text-muted-foreground mb-4">
              添加工具让智能体能够执行更多操作
            </p>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              添加工具
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = toolTypeIcons[tool.type] || Wrench;
            const isTesting = testingToolId === tool.id;
            return (
              <Card key={tool.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{tool.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {toolTypeNames[tool.type] || tool.type}
                        </p>
                      </div>
                    </div>
                    <Badge variant={tool.status === 'active' ? 'success' : 'secondary'}>
                      {tool.status === 'active' ? '启用' : '禁用'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {tool.description || '暂无描述'}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(tool)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      配置
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTest(tool)}
                      disabled={isTesting}
                    >
                      {isTesting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        '测试'
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(tool.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ToolFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        tool={editingTool}
        onSubmit={handleSubmit}
      />
    </div>
  );
}