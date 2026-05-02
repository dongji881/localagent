/**
 * 工具相关类型定义
 * 定义了各种集成工具的数据结构
 */

/** 工具类型 */
export type ToolType = 
  | 'filesystem'
  | 'terminal'
  | 'browser'
  | 'email'
  | 'calendar'
  | 'custom';

/** 工具状态 */
export type ToolStatus = 'active' | 'inactive' | 'error';

/** 工具权限 */
export interface ToolPermission {
  /** 是否需要确认 */
  requireConfirmation: boolean;
  /** 允许的操作列表 */
  allowedOperations: string[];
  /** 限制条件 */
  restrictions?: Record<string, any>;
}

/** 工具配置 */
export interface ToolConfig {
  /** 文件系统工具配置 */
  filesystem?: {
    /** 允许访问的路径 */
    allowedPaths: string[];
    /** 是否允许写入 */
    allowWrite: boolean;
    /** 是否允许删除 */
    allowDelete: boolean;
  };
  /** 终端工具配置 */
  terminal?: {
    /** 允许执行的命令 */
    allowedCommands: string[];
    /** 工作目录 */
    workingDirectory: string;
    /** 超时时间（毫秒） */
    timeout: number;
    /** 是否沙箱隔离 */
    sandbox: boolean;
  };
  /** 浏览器工具配置 */
  browser?: {
    /** 是否启用截图 */
    enableScreenshot: boolean;
    /** 是否启用JavaScript */
    enableJavaScript: boolean;
    /** 用户代理 */
    userAgent?: string;
  };
  /** 邮件工具配置 */
  email?: {
    /** SMTP服务器 */
    host: string;
    /** 端口 */
    port: number;
    /** 用户名 */
    username: string;
    /** 密码（加密存储） */
    password: string;
    /** 是否使用SSL */
    secure: boolean;
  };
  /** 日历工具配置 */
  calendar?: {
    /** 日历类型 */
    type: 'google' | 'outlook' | 'local';
    /** API密钥 */
    apiKey?: string;
  };
  /** 自定义工具配置 */
  custom?: {
    /** 工具脚本路径 */
    scriptPath: string;
    /** 环境变量 */
    env?: Record<string, string>;
  };
}

/** 工具定义 */
export interface Tool {
  /** 工具ID */
  id: string;
  /** 工具名称 */
  name: string;
  /** 工具描述 */
  description: string;
  /** 工具类型 */
  type: ToolType;
  /** 状态 */
  status: ToolStatus;
  /** 配置 */
  config: ToolConfig;
  /** 权限 */
  permission: ToolPermission;
  /** 图标 */
  icon?: string;
  /** 版本 */
  version: string;
  /** 创建时间 */
  createdAt: Date;
  /** 更新时间 */
  updatedAt: Date;
}

/** 工具执行请求 */
export interface ToolExecutionRequest {
  /** 工具ID */
  toolId: string;
  /** 操作名称 */
  operation: string;
  /** 参数 */
  params: Record<string, any>;
}

/** 工具执行结果 */
export interface ToolExecutionResult {
  /** 是否成功 */
  success: boolean;
  /** 结果数据 */
  data?: any;
  /** 错误信息 */
  error?: string;
  /** 执行时间（毫秒） */
  duration: number;
}