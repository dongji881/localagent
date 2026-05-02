/**
 * 聊天相关类型定义
 * 定义了聊天消息、会话的数据结构
 */

/** 消息角色 */
export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';

/** 消息状态 */
export type MessageStatus = 'sending' | 'sent' | 'error' | 'loading';

/** 聊天消息 */
export interface ChatMessage {
  /** 消息ID */
  id: string;
  /** 会话ID */
  conversationId: string;
  /** 角色 */
  role: MessageRole;
  /** 内容 */
  content: string;
  /** 状态 */
  status: MessageStatus;
  /** 附件 */
  attachments?: Attachment[];
  /** 工具调用 */
  toolCalls?: ToolCall[];
  /** 工具调用ID */
  toolCallId?: string;
  /** 元数据 */
  metadata?: Record<string, any>;
  /** 创建时间 */
  createdAt: Date;
}

/** 附件 */
export interface Attachment {
  /** 附件ID */
  id: string;
  /** 文件名 */
  name: string;
  /** 文件类型 */
  type: string;
  /** 文件大小（字节） */
  size: number;
  /** 文件URL */
  url: string;
}

/** 工具调用 */
export interface ToolCall {
  /** 调用ID */
  id: string;
  /** 工具名称 */
  name: string;
  /** 参数 */
  arguments: Record<string, any>;
  /** 结果 */
  result?: any;
}

/** 会话 */
export interface Conversation {
  /** 会话ID */
  id: string;
  /** 标题 */
  title: string;
  /** 智能体ID */
  agentId: string;
  /** 消息数量 */
  messageCount: number;
  /** 最后消息预览 */
  lastMessage?: string;
  /** 创建时间 */
  createdAt: Date;
  /** 更新时间 */
  updatedAt: Date;
}

/** 发送消息请求 */
export interface SendMessageRequest {
  /** 会话ID */
  conversationId: string;
  /** 消息内容 */
  content: string;
  /** 附件 */
  attachments?: File[];
}

/** 流式消息响应 */
export interface StreamMessageResponse {
  /** 消息ID */
  id: string;
  /** 内容块 */
  content: string;
  /** 是否完成 */
  done: boolean;
  /** 错误信息 */
  error?: string;
}