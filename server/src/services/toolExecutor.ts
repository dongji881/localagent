/**
 * 工具执行器
 * 统一处理各种工具的调用
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { logger } from '../utils/logger';
import { ToolExecutionResult } from '@localagent/shared';

const execAsync = promisify(exec);

interface ExecuteToolOptions {
  toolId: string;
  toolType: string;
  config: any;
  operation: string;
  params: Record<string, any>;
}

export const executeTool = async (options: ExecuteToolOptions): Promise<ToolExecutionResult> => {
  const startTime = Date.now();
  
  try {
    let result: any;
    
    switch (options.toolType) {
      case 'filesystem':
        result = await executeFilesystemTool(options);
        break;
      case 'terminal':
        result = await executeTerminalTool(options);
        break;
      case 'browser':
        result = await executeBrowserTool(options);
        break;
      default:
        throw new Error(`不支持的工具类型: ${options.toolType}`);
    }
    
    return {
      success: true,
      data: result,
      duration: Date.now() - startTime,
    };
  } catch (error: any) {
    logger.error(`工具执行失败 [${options.toolId}]:`, error.message);
    return {
      success: false,
      error: error.message,
      duration: Date.now() - startTime,
    };
  }
};

const executeFilesystemTool = async (options: ExecuteToolOptions): Promise<any> => {
  const { operation, params, config } = options;
  const allowedPaths = config?.filesystem?.allowedPaths || [process.cwd()];
  
  const validatePath = (filePath: string): boolean => {
    const resolvedPath = path.resolve(filePath);
    return allowedPaths.some((allowed: string) => 
      resolvedPath.startsWith(path.resolve(allowed))
    );
  };
  
  switch (operation) {
    case 'read': {
      if (!validatePath(params.path)) {
        throw new Error('路径不在允许范围内');
      }
      const content = await fs.readFile(params.path, 'utf-8');
      return { content };
    }
    
    case 'write': {
      if (!config?.filesystem?.allowWrite) {
        throw new Error('写入操作未启用');
      }
      if (!validatePath(params.path)) {
        throw new Error('路径不在允许范围内');
      }
      await fs.writeFile(params.path, params.content, 'utf-8');
      return { success: true };
    }
    
    case 'delete': {
      if (!config?.filesystem?.allowDelete) {
        throw new Error('删除操作未启用');
      }
      if (!validatePath(params.path)) {
        throw new Error('路径不在允许范围内');
      }
      await fs.unlink(params.path);
      return { success: true };
    }
    
    case 'list': {
      if (!validatePath(params.path)) {
        throw new Error('路径不在允许范围内');
      }
      const entries = await fs.readdir(params.path, { withFileTypes: true });
      return entries.map(entry => ({
        name: entry.name,
        isDirectory: entry.isDirectory(),
        isFile: entry.isFile(),
      }));
    }
    
    case 'exists': {
      try {
        await fs.access(params.path);
        return { exists: true };
      } catch {
        return { exists: false };
      }
    }
    
    default:
      throw new Error(`不支持的文件系统操作: ${operation}`);
  }
};

const executeTerminalTool = async (options: ExecuteToolOptions): Promise<any> => {
  const { operation, params, config } = options;
  
  if (operation !== 'execute') {
    throw new Error(`不支持的终端操作: ${operation}`);
  }
  
  if (!config?.terminal?.sandbox) {
    throw new Error('终端沙箱未启用');
  }
  
  const allowedCommands = config?.terminal?.allowedCommands || [];
  const command = params.command;
  
  if (allowedCommands.length > 0 && !allowedCommands.some((allowed: string) => command.startsWith(allowed))) {
    throw new Error(`命令不在允许列表中: ${command}`);
  }
  
  const timeout = config?.terminal?.timeout || 30000;
  const workingDirectory = config?.terminal?.workingDirectory || process.cwd();
  
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: workingDirectory,
      timeout: timeout,
    });
    
    return {
      stdout: stdout.toString(),
      stderr: stderr.toString(),
    };
  } catch (error: any) {
    return {
      stdout: error.stdout?.toString() || '',
      stderr: error.stderr?.toString() || error.message,
      exitCode: error.code || 1,
    };
  }
};

const executeBrowserTool = async (options: ExecuteToolOptions): Promise<any> => {
  const { operation, params } = options;
  
  switch (operation) {
    case 'fetch': {
      const response = await fetch(params.url);
      const content = await response.text();
      return {
        status: response.status,
        content: content,
      };
    }
    
    case 'screenshot': {
      throw new Error('截图功能需要集成 Puppeteer 或 Playwright');
    }
    
    default:
      throw new Error(`不支持的浏览器操作: ${operation}`);
  }
};