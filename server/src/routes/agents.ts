/**
 * 智能体管理路由
 * 处理智能体的 CRUD 操作
 */

import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../database';
import { ApiError } from '../middleware/errorHandler';
import { generateId } from '@localagent/shared';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const agents = db.prepare('SELECT * FROM agents ORDER BY updated_at DESC').all();
  
  const formattedAgents = agents.map((agent: any) => ({
    id: agent.id,
    name: agent.name,
    description: agent.description,
    role: agent.role,
    avatar: agent.avatar,
    status: agent.status,
    config: JSON.parse(agent.config),
    tags: JSON.parse(agent.tags),
    createdAt: new Date(agent.created_at),
    updatedAt: new Date(agent.updated_at),
  }));
  
  res.json({ success: true, data: formattedAgents });
});

router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const db = getDatabase();
  const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(req.params.id) as any;
  
  if (!agent) {
    return next(ApiError.notFound('智能体不存在'));
  }
  
  res.json({
    success: true,
    data: {
      id: agent.id,
      name: agent.name,
      description: agent.description,
      role: agent.role,
      avatar: agent.avatar,
      status: agent.status,
      config: JSON.parse(agent.config),
      tags: JSON.parse(agent.tags),
      createdAt: new Date(agent.created_at),
      updatedAt: new Date(agent.updated_at),
    },
  });
});

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, role, avatar, config, tags } = req.body;
    
    if (!name || !role) {
      return next(ApiError.badRequest('名称和角色不能为空'));
    }
    
    const id = generateId();
    const defaultConfig = {
      systemPrompt: '',
      temperature: 0.7,
      maxTokens: 4096,
      model: 'deepseek-v3',
      enableTools: true,
      toolIds: [],
      enableMemory: true,
      memoryWindowSize: 10,
    };
    
    db.prepare(`
      INSERT INTO agents (id, name, description, role, avatar, config, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      description || '',
      role,
      avatar || null,
      JSON.stringify({ ...defaultConfig, ...config }),
      JSON.stringify(tags || [])
    );
    
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(id) as any;
    
    res.status(201).json({
      success: true,
      data: {
        id: agent.id,
        name: agent.name,
        description: agent.description,
        role: agent.role,
        avatar: agent.avatar,
        status: agent.status,
        config: JSON.parse(agent.config),
        tags: JSON.parse(agent.tags),
        createdAt: new Date(agent.created_at),
        updatedAt: new Date(agent.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, role, avatar, status, config, tags } = req.body;
    
    const existing = db.prepare('SELECT * FROM agents WHERE id = ?').get(req.params.id) as any;
    if (!existing) {
      return next(ApiError.notFound('智能体不存在'));
    }
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (role !== undefined) { updates.push('role = ?'); values.push(role); }
    if (avatar !== undefined) { updates.push('avatar = ?'); values.push(avatar); }
    if (status !== undefined) { updates.push('status = ?'); values.push(status); }
    if (config !== undefined) {
      const mergedConfig = { ...JSON.parse(existing.config), ...config };
      updates.push('config = ?');
      values.push(JSON.stringify(mergedConfig));
    }
    if (tags !== undefined) { updates.push('tags = ?'); values.push(JSON.stringify(tags)); }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.params.id);
    
    db.prepare(`UPDATE agents SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(req.params.id) as any;
    
    res.json({
      success: true,
      data: {
        id: agent.id,
        name: agent.name,
        description: agent.description,
        role: agent.role,
        avatar: agent.avatar,
        status: agent.status,
        config: JSON.parse(agent.config),
        tags: JSON.parse(agent.tags),
        createdAt: new Date(agent.created_at),
        updatedAt: new Date(agent.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    
    const existing = db.prepare('SELECT * FROM agents WHERE id = ?').get(req.params.id);
    if (!existing) {
      return next(ApiError.notFound('智能体不存在'));
    }
    
    db.prepare('DELETE FROM agents WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '智能体已删除' });
  } catch (error) {
    next(error);
  }
});

export { router as agentRoutes };