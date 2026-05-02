/**
 * 智能体相关类型定义
 * 定义了智能体的数据结构和配置选项
 */

/** 智能体状态 */
export type AgentStatus = 'active' | 'inactive' | 'archived';

/** 支持的AI模型 */
export type AIModel = 
  | 'mimo-2.5-pro'
  | 'deepseek-v3'
  | 'qwen-3'
  | 'gpt-4'
  | 'gpt-3.5-turbo'
  | 'claude-3-opus'
  | 'claude-3-sonnet'
  | string;

/** 智能体配置 */
export interface AgentConfig {
  /** 系统提示词 */
  systemPrompt: string;
  /** 温度参数 (0-2) */
  temperature: number;
  /** 最大token数 */
  maxTokens: number;
  /** 使用的模型 */
  model: AIModel;
  /** 是否启用工具调用 */
  enableTools: boolean;
  /** 可用工具ID列表 */
  toolIds: string[];
  /** 是否启用记忆 */
  enableMemory: boolean;
  /** 记忆窗口大小 */
  memoryWindowSize: number;
}

/** 智能体接口 */
export interface Agent {
  /** 智能体ID */
  id: string;
  /** 智能体名称 */
  name: string;
  /** 智能体描述 */
  description: string;
  /** 角色设定 */
  role: string;
  /** 头像URL */
  avatar?: string;
  /** 状态 */
  status: AgentStatus;
  /** 配置 */
  config: AgentConfig;
  /** 标签 */
  tags: string[];
  /** 创建时间 */
  createdAt: Date;
  /** 更新时间 */
  updatedAt: Date;
}

/** 创建智能体请求 */
export interface CreateAgentRequest {
  name: string;
  description?: string;
  role: string;
  avatar?: string;
  config?: Partial<AgentConfig>;
  tags?: string[];
}

/** 更新智能体请求 */
export interface UpdateAgentRequest {
  name?: string;
  description?: string;
  role?: string;
  avatar?: string;
  status?: AgentStatus;
  config?: Partial<AgentConfig>;
  tags?: string[];
}

/** 智能体导出格式 */
export interface AgentExport {
  version: string;
  agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>;
}