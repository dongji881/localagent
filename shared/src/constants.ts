/**
 * 常量定义
 * 定义了项目中使用的常量
 */

/** API基础路径 */
export const API_BASE_PATH = '/api/v1';

/** 默认端口 */
export const DEFAULT_PORT = 3001;

/** 默认前端端口 */
export const DEFAULT_CLIENT_PORT = 3000;

/** 支持的AI模型列表 */
export const SUPPORTED_MODELS = [
  { id: 'mimo-2.5-pro', name: 'Mimo 2.5 Pro', provider: 'mimo' },
  { id: 'deepseek-v3', name: 'DeepSeek V3', provider: 'deepseek' },
  { id: 'qwen-3', name: 'Qwen 3', provider: 'qwen' },
  { id: 'gpt-4', name: 'GPT-4', provider: 'openai' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai' },
  { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'anthropic' },
  { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', provider: 'anthropic' },
] as const;

/** 默认智能体配置 */
export const DEFAULT_AGENT_CONFIG = {
  temperature: 0.7,
  maxTokens: 4096,
  model: 'deepseek-v3',
  enableTools: true,
  toolIds: [],
  enableMemory: true,
  memoryWindowSize: 10,
} as const;

/** 节点类型配置 */
export const NODE_TYPE_CONFIG = {
  start: { name: '开始', color: '#22c55e', icon: 'Play' },
  end: { name: '结束', color: '#ef4444', icon: 'Square' },
  ai_call: { name: 'AI调用', color: '#8b5cf6', icon: 'Bot' },
  tool_call: { name: '工具调用', color: '#f59e0b', icon: 'Wrench' },
  condition: { name: '条件判断', color: '#3b82f6', icon: 'GitBranch' },
  loop: { name: '循环', color: '#ec4899', icon: 'Repeat' },
  variable: { name: '变量', color: '#06b6d4', icon: 'Variable' },
  human_input: { name: '人工输入', color: '#f97316', icon: 'User' },
} as const;

/** 工具类型配置 */
export const TOOL_TYPE_CONFIG = {
  filesystem: { name: '文件系统', icon: 'FolderOpen', description: '读取、写入、删除文件' },
  terminal: { name: '终端', icon: 'Terminal', description: '执行命令（沙箱隔离）' },
  browser: { name: '浏览器', icon: 'Globe', description: '网页抓取、截图' },
  email: { name: '邮件', icon: 'Mail', description: '发送邮件' },
  calendar: { name: '日历', icon: 'Calendar', description: '创建事件' },
  custom: { name: '自定义', icon: 'Puzzle', description: '自定义工具插件' },
} as const;

/** 错误消息 */
export const ERROR_MESSAGES = {
  INVALID_INPUT: '输入数据无效',
  NOT_FOUND: '资源不存在',
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '禁止访问',
  INTERNAL_ERROR: '服务器内部错误',
  NETWORK_ERROR: '网络连接错误',
  TIMEOUT: '请求超时',
  RATE_LIMIT: '请求过于频繁',
} as const;

/** 成功消息 */
export const SUCCESS_MESSAGES = {
  CREATED: '创建成功',
  UPDATED: '更新成功',
  DELETED: '删除成功',
  SAVED: '保存成功',
} as const;