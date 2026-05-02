/**
 * 示例数据脚本
 * 用于生成默认智能体和工作流
 */

import { initDatabase, closeDatabase, getDatabase } from '../database';
import { generateId } from '@localagent/shared';
import { logger } from '../utils/logger';

const seedData = async () => {
  try {
    await initDatabase();
    const db = getDatabase();

    const agents = [
      {
        id: generateId(),
        name: '通用助手',
        description: '一个全能型AI助手，可以回答问题、编写代码、分析数据',
        role: '你是一个专业的AI助手，擅长回答各种问题、编写代码和分析数据。请用中文回复。',
        config: JSON.stringify({
          systemPrompt: '你是一个专业的AI助手，擅长回答各种问题、编写代码和分析数据。请用中文回复。',
          temperature: 0.7,
          maxTokens: 4096,
          model: 'deepseek-v3',
          enableTools: true,
          toolIds: [],
          enableMemory: true,
          memoryWindowSize: 10,
        }),
        tags: JSON.stringify(['通用', '编程', '分析']),
      },
      {
        id: generateId(),
        name: '代码助手',
        description: '专注于代码编写和调试的AI助手',
        role: '你是一个专业的软件工程师，擅长编写高质量的代码。请始终提供完整、可运行的代码。',
        config: JSON.stringify({
          systemPrompt: '你是一个专业的软件工程师，擅长编写高质量的代码。请始终提供完整、可运行的代码。使用 TypeScript 和最佳实践。',
          temperature: 0.3,
          maxTokens: 8192,
          model: 'deepseek-v3',
          enableTools: true,
          toolIds: [],
          enableMemory: true,
          memoryWindowSize: 5,
        }),
        tags: JSON.stringify(['编程', 'TypeScript', '调试']),
      },
      {
        id: generateId(),
        name: '写作助手',
        description: '帮助撰写文章、报告和文档的AI助手',
        role: '你是一个优秀的写作助手，擅长撰写各种文体的文章。请确保文章结构清晰、语言流畅。',
        config: JSON.stringify({
          systemPrompt: '你是一个优秀的写作助手，擅长撰写各种文体的文章。请确保文章结构清晰、语言流畅、逻辑严密。',
          temperature: 0.9,
          maxTokens: 4096,
          model: 'qwen-3',
          enableTools: false,
          toolIds: [],
          enableMemory: true,
          memoryWindowSize: 10,
        }),
        tags: JSON.stringify(['写作', '文章', '文档']),
      },
    ];

    for (const agent of agents) {
      db.prepare(`
        INSERT OR IGNORE INTO agents (id, name, description, role, config, tags)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(agent.id, agent.name, agent.description, agent.role, agent.config, agent.tags);
    }

    const workflows = [
      {
        id: generateId(),
        name: '代码审查工作流',
        description: '自动化代码审查流程：读取代码 -> AI分析 -> 生成报告',
        status: 'active',
        nodes: JSON.stringify([
          {
            id: 'start-1',
            type: 'start',
            name: '开始',
            position: { x: 250, y: 50 },
            config: {},
            inputs: [],
            outputs: [{ id: 'out-1', name: '输出', type: 'output', dataType: 'any' }],
          },
          {
            id: 'ai-1',
            type: 'ai_call',
            name: 'AI代码分析',
            position: { x: 250, y: 200 },
            config: { prompt: '请分析以下代码，指出潜在问题和改进建议：{{input}}' },
            inputs: [{ id: 'in-1', name: '输入', type: 'input', dataType: 'string' }],
            outputs: [{ id: 'out-1', name: '输出', type: 'output', dataType: 'string' }],
          },
          {
            id: 'end-1',
            type: 'end',
            name: '结束',
            position: { x: 250, y: 350 },
            config: {},
            inputs: [{ id: 'in-1', name: '输入', type: 'input', dataType: 'any' }],
            outputs: [],
          },
        ]),
        edges: JSON.stringify([
          { id: 'e-1', source: 'start-1', sourcePort: 'out-1', target: 'ai-1', targetPort: 'in-1' },
          { id: 'e-2', source: 'ai-1', sourcePort: 'out-1', target: 'end-1', targetPort: 'in-1' },
        ]),
        variables: JSON.stringify([{ name: 'input', type: 'string', description: '待审查的代码' }]),
        tags: JSON.stringify(['代码', '审查']),
      },
      {
        id: generateId(),
        name: '文件处理工作流',
        description: '读取文件内容并生成摘要报告',
        status: 'draft',
        nodes: JSON.stringify([
          {
            id: 'start-1',
            type: 'start',
            name: '开始',
            position: { x: 250, y: 50 },
            config: {},
            inputs: [],
            outputs: [{ id: 'out-1', name: '输出', type: 'output', dataType: 'any' }],
          },
          {
            id: 'tool-1',
            type: 'tool_call',
            name: '读取文件',
            position: { x: 250, y: 200 },
            config: { toolId: 'filesystem', operation: 'read', params: { path: '{{filePath}}' } },
            inputs: [{ id: 'in-1', name: '输入', type: 'input', dataType: 'string' }],
            outputs: [{ id: 'out-1', name: '输出', type: 'output', dataType: 'string' }],
          },
          {
            id: 'ai-1',
            type: 'ai_call',
            name: '生成摘要',
            position: { x: 250, y: 350 },
            config: { prompt: '请为以下内容生成简要摘要：{{input}}' },
            inputs: [{ id: 'in-1', name: '输入', type: 'input', dataType: 'string' }],
            outputs: [{ id: 'out-1', name: '输出', type: 'output', dataType: 'string' }],
          },
          {
            id: 'end-1',
            type: 'end',
            name: '结束',
            position: { x: 250, y: 500 },
            config: {},
            inputs: [{ id: 'in-1', name: '输入', type: 'input', dataType: 'any' }],
            outputs: [],
          },
        ]),
        edges: JSON.stringify([
          { id: 'e-1', source: 'start-1', sourcePort: 'out-1', target: 'tool-1', targetPort: 'in-1' },
          { id: 'e-2', source: 'tool-1', sourcePort: 'out-1', target: 'ai-1', targetPort: 'in-1' },
          { id: 'e-3', source: 'ai-1', sourcePort: 'out-1', target: 'end-1', targetPort: 'in-1' },
        ]),
        variables: JSON.stringify([{ name: 'filePath', type: 'string', description: '文件路径' }]),
        tags: JSON.stringify(['文件', '摘要']),
      },
    ];

    for (const workflow of workflows) {
      db.prepare(`
        INSERT OR IGNORE INTO workflows (id, name, description, status, nodes, edges, variables, tags)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        workflow.id, workflow.name, workflow.description, workflow.status,
        workflow.nodes, workflow.edges, workflow.variables, workflow.tags
      );
    }

    const tools = [
      {
        id: generateId(),
        name: '文件系统',
        description: '读取、写入和管理本地文件',
        type: 'filesystem',
        status: 'active',
        config: JSON.stringify({
          filesystem: {
            allowedPaths: [process.cwd()],
            allowWrite: true,
            allowDelete: false,
          },
        }),
        permission: JSON.stringify({
          requireConfirmation: true,
          allowedOperations: ['read', 'write', 'list', 'exists'],
        }),
        icon: 'FolderOpen',
      },
      {
        id: generateId(),
        name: '终端',
        description: '在沙箱中执行终端命令',
        type: 'terminal',
        status: 'active',
        config: JSON.stringify({
          terminal: {
            allowedCommands: ['ls', 'cat', 'echo', 'pwd', 'date'],
            workingDirectory: process.cwd(),
            timeout: 30000,
            sandbox: true,
          },
        }),
        permission: JSON.stringify({
          requireConfirmation: true,
          allowedOperations: ['execute'],
        }),
        icon: 'Terminal',
      },
      {
        id: generateId(),
        name: '网页抓取',
        description: '获取网页内容',
        type: 'browser',
        status: 'active',
        config: JSON.stringify({
          browser: {
            enableScreenshot: false,
            enableJavaScript: false,
          },
        }),
        permission: JSON.stringify({
          requireConfirmation: false,
          allowedOperations: ['fetch'],
        }),
        icon: 'Globe',
      },
    ];

    for (const tool of tools) {
      db.prepare(`
        INSERT OR IGNORE INTO tools (id, name, description, type, status, config, permission, icon)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(tool.id, tool.name, tool.description, tool.type, tool.status, tool.config, tool.permission, tool.icon);
    }

    logger.info('示例数据初始化完成');
    logger.info(`  - ${agents.length} 个智能体`);
    logger.info(`  - ${workflows.length} 个工作流`);
    logger.info(`  - ${tools.length} 个工具`);

    closeDatabase();
  } catch (error) {
    logger.error('示例数据初始化失败:', error);
    process.exit(1);
  }
};

seedData();