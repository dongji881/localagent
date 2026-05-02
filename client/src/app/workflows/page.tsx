'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GitBranch, Plus, Edit, Trash2, Play } from 'lucide-react';

export default function WorkflowsPage() {
  const { workflows, fetchWorkflows, createWorkflow, deleteWorkflow } = useWorkflowStore();
  const router = useRouter();

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const handleCreate = async () => {
    try {
      const response: any = await createWorkflow({
        name: '新建工作流',
        description: '',
        nodes: [],
        edges: [],
        variables: [],
        tags: [],
        status: 'draft',
      });
      const id = response?.id;
      if (id) {
        router.push(`/workflows/editor?id=${id}`);
      } else {
        router.push('/workflows/editor');
      }
    } catch {
      router.push('/workflows/editor');
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/workflows/editor?id=${id}`);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定要删除工作流"${name}"吗？`)) {
      await deleteWorkflow(id);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">工作流</h1>
          <p className="text-muted-foreground mt-1">
            创建和管理自动化工作流
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          创建工作流
        </Button>
      </div>

      {workflows.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">暂无工作流</p>
            <p className="text-muted-foreground mb-4">
              创建你的第一个自动化工作流
            </p>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              创建工作流
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{workflow.name}</CardTitle>
                  <Badge variant={workflow.status === 'active' ? 'success' : 'secondary'}>
                    {workflow.status === 'active' ? '活跃' : '草稿'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {workflow.description || '暂无描述'}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <span>{workflow.nodes?.length || 0} 个节点</span>
                  <span>·</span>
                  <span>{workflow.edges?.length || 0} 个连接</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(workflow.id)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(workflow.id)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(workflow.id, workflow.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}