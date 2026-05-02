/**
 * 工具管理路由
 * 处理工具的 CRUD 操作和执行
 */

import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../database';
import { ApiError } from '../middleware/errorHandler';
import { generateId } from '@localagent/shared';
import { executeTool } from '../services/toolExecutor';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const tools = db.prepare('SELECT * FROM tools ORDER BY name').all();
  
  const formatted = tools.map((tool: any) => ({
    id: tool.id,
    name: tool.name,
    description: tool.description,
    type: tool.type,
    status: tool.status,
    config: JSON.parse(tool.config),
    permission: JSON.parse(tool.permission),
    icon: tool.icon,
    version: tool.version,
    createdAt: new Date(tool.created_at),
    updatedAt: new Date(tool.updated_at),
  }));
  
  res.json({ success: true, data: formatted });
});

router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const db = getDatabase();
  const tool = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id) as any;
  
  if (!tool) {
    return next(ApiError.notFound('工具不存在'));
  }
  
  res.json({
    success: true,
    data: {
      id: tool.id,
      name: tool.name,
      description: tool.description,
      type: tool.type,
      status: tool.status,
      config: JSON.parse(tool.config),
      permission: JSON.parse(tool.permission),
      icon: tool.icon,
      version: tool.version,
      createdAt: new Date(tool.created_at),
      updatedAt: new Date(tool.updated_at),
    },
  });
});

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, type, config, permission, icon } = req.body;
    
    if (!name || !type) {
      return next(ApiError.badRequest('工具名称和类型不能为空'));
    }
    
    const id = generateId();
    
    db.prepare(`
      INSERT INTO tools (id, name, description, type, config, permission, icon)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      description || '',
      type,
      JSON.stringify(config || {}),
      JSON.stringify(permission || { requireConfirmation: false, allowedOperations: [] }),
      icon || null
    );
    
    const tool = db.prepare('SELECT * FROM tools WHERE id = ?').get(id) as any;
    
    res.status(201).json({
      success: true,
      data: {
        id: tool.id,
        name: tool.name,
        description: tool.description,
        type: tool.type,
        status: tool.status,
        config: JSON.parse(tool.config),
        permission: JSON.parse(tool.permission),
        icon: tool.icon,
        version: tool.version,
        createdAt: new Date(tool.created_at),
        updatedAt: new Date(tool.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, status, config, permission, icon } = req.body;
    
    const existing = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id) as any;
    if (!existing) {
      return next(ApiError.notFound('工具不存在'));
    }
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (status !== undefined) { updates.push('status = ?'); values.push(status); }
    if (config !== undefined) {
      const merged = { ...JSON.parse(existing.config), ...config };
      updates.push('config = ?');
      values.push(JSON.stringify(merged));
    }
    if (permission !== undefined) {
      const merged = { ...JSON.parse(existing.permission), ...permission };
      updates.push('permission = ?');
      values.push(JSON.stringify(merged));
    }
    if (icon !== undefined) { updates.push('icon = ?'); values.push(icon); }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.params.id);
    
    db.prepare(`UPDATE tools SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    
    const tool = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id) as any;
    
    res.json({
      success: true,
      data: {
        id: tool.id,
        name: tool.name,
        description: tool.description,
        type: tool.type,
        status: tool.status,
        config: JSON.parse(tool.config),
        permission: JSON.parse(tool.permission),
        icon: tool.icon,
        version: tool.version,
        createdAt: new Date(tool.created_at),
        updatedAt: new Date(tool.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    
    const existing = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id);
    if (!existing) {
      return next(ApiError.notFound('工具不存在'));
    }
    
    db.prepare('DELETE FROM tools WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '工具已删除' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/execute', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const tool = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id) as any;
    
    if (!tool) {
      return next(ApiError.notFound('工具不存在'));
    }
    
    if (tool.status !== 'active') {
      return next(ApiError.badRequest('工具未启用'));
    }
    
    const { operation, params } = req.body;
    
    const result = await executeTool({
      toolId: tool.id,
      toolType: tool.type,
      config: JSON.parse(tool.config),
      operation,
      params,
    });
    
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

export { router as toolRoutes };