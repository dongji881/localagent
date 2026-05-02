/**
 * 设置相关类型定义
 * 定义了系统设置、API配置等数据结构
 */

/** 主题类型 */
export type Theme = 'dark' | 'light' | 'system';

/** 语言类型 */
export type Language = 'zh-CN' | 'en-US';

/** API提供商 */
export type APIProvider = 
  | 'mimo'
  | 'deepseek'
  | 'qwen'
  | 'openai'
  | 'anthropic'
  | 'custom';

/** API密钥配置 */
export interface APIKeyConfig {
  /** 提供商 */
  provider: APIProvider;
  /** API密钥 */
  apiKey: string;
  /** API基础URL */
  baseUrl?: string;
  /** 是否启用 */
  enabled: boolean;
}

/** 系统设置 */
export interface SystemSettings {
  /** 主题 */
  theme: Theme;
  /** 语言 */
  language: Language;
  /** 服务器端口 */
  port: number;
  /** 是否开机自启 */
  autoStart: boolean;
  /** 是否启用通知 */
  enableNotifications: boolean;
  /** 日志级别 */
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

/** 安全设置 */
export interface SecuritySettings {
  /** 是否启用沙箱 */
  enableSandbox: boolean;
  /** 沙箱权限 */
  sandboxPermissions: {
    /** 文件系统访问 */
    filesystem: boolean;
    /** 网络访问 */
    network: boolean;
    /** 终端执行 */
    terminal: boolean;
  };
  /** 允许的IP地址 */
  allowedIPs: string[];
  /** API访问密钥 */
  apiKey?: string;
}

/** 插件信息 */
export interface Plugin {
  /** 插件ID */
  id: string;
  /** 插件名称 */
  name: string;
  /** 描述 */
  description: string;
  /** 版本 */
  version: string;
  /** 作者 */
  author: string;
  /** 是否启用 */
  enabled: boolean;
  /** 配置 */
  config?: Record<string, any>;
}

/** 完整设置 */
export interface Settings {
  /** 系统设置 */
  system: SystemSettings;
  /** API密钥列表 */
  apiKeys: APIKeyConfig[];
  /** 安全设置 */
  security: SecuritySettings;
  /** 已安装插件 */
  plugins: Plugin[];
}

/** 更新设置请求 */
export interface UpdateSettingsRequest {
  system?: Partial<SystemSettings>;
  apiKeys?: APIKeyConfig[];
  security?: Partial<SecuritySettings>;
}