'use client';

import React, { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { WorkflowEditor } from './WorkflowEditor';
import { Node, Edge } from 'reactflow';
import toast from 'react-hot-toast';

function WorkflowEditorContent() {
  const { currentWorkflow, fetchWorkflow, updateWorkflow } = useWorkflowStore();
  const searchParams = useSearchParams();
  const workflowId = searchParams.get('id');

  useEffect(() => {
    if (workflowId) {
      fetchWorkflow(workflowId);
    }
  }, [workflowId, fetchWorkflow]);

  const handleSave = async (nodes: Node[], edges: Edge[]) => {
    if (!currentWorkflow) return;

    try {
      await updateWorkflow(currentWorkflow.id, {
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type as any,
          name: n.data.label,
          position: n.position,
          config: {},
          inputs: [],
          outputs: [],
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          sourcePort: 'default',
          target: e.target,
          targetPort: 'default',
          condition: e.label as string,
        })),
      });
      toast.success('工作流已保存');
    } catch (error) {
      toast.error('保存失败');
    }
  };

  const handleRun = () => {
    toast.success('工作流开始执行');
  };

  const initialNodes: Node[] =
    currentWorkflow?.nodes?.map((n: any) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: { label: n.name },
    })) || [
      {
        id: 'start-1',
        type: 'start',
        position: { x: 250, y: 50 },
        data: { label: '开始' },
      },
    ];

  const initialEdges: Edge[] =
    currentWorkflow?.edges?.map((e: any) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.condition,
      animated: true,
    })) || [];

  return (
    <div className="h-full">
      <WorkflowEditor
        initialNodes={initialNodes}
        initialEdges={initialEdges}
        onSave={handleSave}
        onRun={handleRun}
      />
    </div>
  );
}

export function WorkflowEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <WorkflowEditorContent />
    </Suspense>
  );
}
