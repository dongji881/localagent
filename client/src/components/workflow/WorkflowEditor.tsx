'use client';

import React, { useCallback, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { Button } from '@/components/ui/button';
import {
  Play,
  Square,
  Bot,
  Wrench,
  GitBranch,
  Repeat,
  Variable,
  User,
  Save,
  PlayCircle,
} from 'lucide-react';

interface WorkflowEditorProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onSave?: (nodes: Node[], edges: Edge[]) => void;
  onRun?: () => void;
}

const nodeColors: Record<string, string> = {
  start: '#22c55e',
  end: '#ef4444',
  ai_call: '#8b5cf6',
  tool_call: '#f59e0b',
  condition: '#3b82f6',
  loop: '#ec4899',
  variable: '#06b6d4',
  human_input: '#f97316',
};

const nodeIcons: Record<string, any> = {
  start: Play,
  end: Square,
  ai_call: Bot,
  tool_call: Wrench,
  condition: GitBranch,
  loop: Repeat,
  variable: Variable,
  human_input: User,
};

const nodeLabels: Record<string, string> = {
  start: '开始',
  end: '结束',
  ai_call: 'AI调用',
  tool_call: '工具调用',
  condition: '条件判断',
  loop: '循环',
  variable: '变量',
  human_input: '人工输入',
};

function CustomNode({ data, type }: { data: any; type: string }) {
  const Icon = nodeIcons[type] || Bot;
  const color = nodeColors[type] || '#6b7280';

  return (
    <div
      className="px-4 py-3 rounded-lg border-2 bg-card shadow-lg min-w-[150px]"
      style={{ borderColor: color }}
    >
      {type !== 'start' && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: color }}
        />
      )}

      <div className="flex items-center gap-2">
        <div
          className="p-1.5 rounded-md"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <div>
          <p className="text-xs font-medium" style={{ color }}>
            {nodeLabels[type]}
          </p>
          <p className="text-sm font-semibold text-foreground">
            {data.label || '未命名'}
          </p>
        </div>
      </div>

      {type !== 'end' && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: color }}
        />
      )}
    </div>
  );
}

const nodeTypes = {
  start: (props: any) => <CustomNode {...props} type="start" />,
  end: (props: any) => <CustomNode {...props} type="end" />,
  ai_call: (props: any) => <CustomNode {...props} type="ai_call" />,
  tool_call: (props: any) => <CustomNode {...props} type="tool_call" />,
  condition: (props: any) => <CustomNode {...props} type="condition" />,
  loop: (props: any) => <CustomNode {...props} type="loop" />,
  variable: (props: any) => <CustomNode {...props} type="variable" />,
  human_input: (props: any) => <CustomNode {...props} type="human_input" />,
};

const defaultNodes: Node[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 250, y: 50 },
    data: { label: '开始' },
  },
];

const defaultEdges: Edge[] = [];

export function WorkflowEditor({
  initialNodes = defaultNodes,
  initialEdges = defaultEdges,
  onSave,
  onRun,
}: WorkflowEditorProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge({ ...params, animated: true }, eds));
    },
    [setEdges]
  );

  const addNode = (type: string) => {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100,
      },
      data: { label: nodeLabels[type] || '新节点' },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleSave = () => {
    onSave?.(nodes, edges);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-border p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">工作流编辑器</h2>
          <span className="text-sm text-muted-foreground">
            {nodes.length} 个节点 · {edges.length} 个连接
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="h-4 w-4 mr-1" />
            保存
          </Button>
          <Button size="sm" onClick={onRun}>
            <PlayCircle className="h-4 w-4 mr-1" />
            运行
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        <div className="w-48 border-r border-border p-3 space-y-2">
          <p className="text-sm font-medium text-muted-foreground mb-3">
            添加节点
          </p>
          {Object.entries(nodeLabels).map(([type, label]) => {
            const Icon = nodeIcons[type];
            const color = nodeColors[type];
            return (
              <button
                key={type}
                onClick={() => addNode(type)}
                className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors text-left"
              >
                <div
                  className="p-1 rounded"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color }} />
                </div>
                <span className="text-sm">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <MiniMap
              nodeColor={(node) => nodeColors[node.type || ''] || '#6b7280'}
              maskColor="rgba(0,0,0,0.2)"
            />
            <Background
              variant={BackgroundVariant.Dots}
              gap={16}
              size={1}
              color="hsl(var(--border))"
            />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}