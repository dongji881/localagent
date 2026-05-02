/**
 * 工作流相关类型定义
 * 定义了工作流、节点、边的数据结构
 */

/** 节点类型 */
export type NodeType = 
  | 'start'
  | 'end'
  | 'ai_call'
  | 'tool_call'
  | 'condition'
  | 'loop'
  | 'variable'
  | 'human_input';

/** 工作流状态 */
export type WorkflowStatus = 'draft' | 'active' | 'archived';

/** 执行状态 */
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

/** 节点端口 */
export interface NodePort {
  /** 端口ID */
  id: string;
  /** 端口名称 */
  name: string;
  /** 端口类型 */
  type: 'input' | 'output';
  /** 数据类型 */
  dataType: string;
}

/** 节点位置 */
export interface Position {
  x: number;
  y: number;
}

/** 工作流节点 */
export interface WorkflowNode {
  /** 节点ID */
  id: string;
  /** 节点类型 */
  type: NodeType;
  /** 节点名称 */
  name: string;
  /** 节点描述 */
  description?: string;
  /** 节点位置 */
  position: Position;
  /** 节点配置 */
  config: Record<string, any>;
  /** 输入端口 */
  inputs: NodePort[];
  /** 输出端口 */
  outputs: NodePort[];
}

/** 节点连接边 */
export interface WorkflowEdge {
  /** 边ID */
  id: string;
  /** 源节点ID */
  source: string;
  /** 源端口ID */
  sourcePort: string;
  /** 目标节点ID */
  target: string;
  /** 目标端口ID */
  targetPort: string;
  /** 条件表达式（条件节点使用） */
  condition?: string;
}

/** 工作流变量 */
export interface WorkflowVariable {
  /** 变量名 */
  name: string;
  /** 变量类型 */
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  /** 默认值 */
  defaultValue?: any;
  /** 描述 */
  description?: string;
}

/** 工作流 */
export interface Workflow {
  /** 工作流ID */
  id: string;
  /** 工作流名称 */
  name: string;
  /** 描述 */
  description: string;
  /** 状态 */
  status: WorkflowStatus;
  /** 节点列表 */
  nodes: WorkflowNode[];
  /** 边列表 */
  edges: WorkflowEdge[];
  /** 变量 */
  variables: WorkflowVariable[];
  /** 标签 */
  tags: string[];
  /** 创建时间 */
  createdAt: Date;
  /** 更新时间 */
  updatedAt: Date;
}

/** 工作流执行记录 */
export interface WorkflowExecution {
  /** 执行ID */
  id: string;
  /** 工作流ID */
  workflowId: string;
  /** 执行状态 */
  status: ExecutionStatus;
  /** 输入参数 */
  inputs: Record<string, any>;
  /** 输出结果 */
  outputs?: Record<string, any>;
  /** 执行日志 */
  logs: ExecutionLog[];
  /** 开始时间 */
  startedAt: Date;
  /** 结束时间 */
  endedAt?: Date;
  /** 错误信息 */
  error?: string;
}

/** 执行日志 */
export interface ExecutionLog {
  /** 日志ID */
  id: string;
  /** 节点ID */
  nodeId: string;
  /** 节点名称 */
  nodeName: string;
  /** 日志级别 */
  level: 'info' | 'warn' | 'error' | 'debug';
  /** 消息 */
  message: string;
  /** 数据 */
  data?: any;
  /** 时间戳 */
  timestamp: Date;
}