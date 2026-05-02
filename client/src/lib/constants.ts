export const AI_MODELS = [
  { id: 'mimo-2.5-pro', name: 'Mimo 2.5 Pro', provider: 'mimo' },
  { id: 'deepseek-v3', name: 'DeepSeek V3', provider: 'deepseek' },
  { id: 'qwen-3', name: 'Qwen 3', provider: 'qwen' },
  { id: 'gpt-4', name: 'GPT-4', provider: 'openai' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai' },
  { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'anthropic' },
  { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', provider: 'anthropic' },
] as const;

export const TOOL_TYPES = [
  { id: 'filesystem', name: '文件系统', icon: 'FolderOpen', description: '读取、写入、删除文件' },
  { id: 'terminal', name: '终端', icon: 'Terminal', description: '执行命令（沙箱隔离）' },
  { id: 'browser', name: '浏览器', icon: 'Globe', description: '网页抓取、截图' },
  { id: 'email', name: '邮件', icon: 'Mail', description: '发送邮件' },
  { id: 'calendar', name: '日历', icon: 'Calendar', description: '创建事件' },
  { id: 'custom', name: '自定义', icon: 'Puzzle', description: '自定义工具插件' },
] as const;

export const NODE_TYPES = [
  { type: 'start', label: '开始', color: '#22c55e' },
  { type: 'end', label: '结束', color: '#ef4444' },
  { type: 'ai_call', label: 'AI调用', color: '#8b5cf6' },
  { type: 'tool_call', label: '工具调用', color: '#f59e0b' },
  { type: 'condition', label: '条件判断', color: '#3b82f6' },
  { type: 'loop', label: '循环', color: '#ec4899' },
  { type: 'variable', label: '变量', color: '#06b6d4' },
  { type: 'human_input', label: '人工输入', color: '#f97316' },
] as const;