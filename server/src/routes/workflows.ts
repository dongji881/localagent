/**
 * 工作流管理路由
 * 处理工作流的 CRUD 操作和执行
 */

import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../database';
import { ApiError } from '../middleware/errorHandler';
import { generateId } from '@localagent/shared';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const workflows = db.prepare('SELECT * FROM workflows ORDER BY updated_at DESC').all();
  
  const formatted = workflows.map((wf: any) => ({
    id: wf.id,
    name: wf.name,
    description: wf.description,
    status: wf.status,
    nodes: JSON.parse(wf.nodes),
    edges: JSON.parse(wf.edges),
    variables: JSON.parse(wf.variables),
    tags: JSON.parse(wf.tags),
    createdAt: new Date(wf.created_at),
    updatedAt: new Date(wf.updated_at),
  }));
  
  res.json({ success: true, data: formatted });
});

router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const db = getDatabase();
  const workflow = db.prepare('SELECT * FROM workflows WHERE id = ?').get(req.params.id) as any;
  
  if (!workflow) {
    return next(ApiError.notFound('工作流不存在'));
  }
  
  res.json({
    success: true,
    data: {
      id: workflow.id,
      name: workflow.name,
      description: workflow.description,
      status: workflow.status,
      nodes: JSON.parse(workflow.nodes),
      edges: JSON.parse(workflow.edges),
      variables: JSON.parse(workflow.variables),
      tags: JSON.parse(workflow.tags),
      createdAt: new Date(workflow.created_at),
      updatedAt: new Date(workflow.updated_at),
    },
  });
});

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, nodes, edges, variables, tags } = req.body;
    
    if (!name) {
      return next(ApiError.badRequest('工作流名称不能为空'));
    }
    
    const id = generateId();
    
    db.prepare(`
      INSERT INTO workflows (id, name, description, nodes, edges, variables, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      description || '',
      JSON.stringify(nodes || []),
      JSON.stringify(edges || []),
      JSON.stringify(variables || []),
      JSON.stringify(tags || [])
    );
    
    const workflow = db.prepare('SELECT * FROM workflows WHERE id = ?').get(id) as any;
    
    res.status(201).json({
      success: true,
      data: {
        id: workflow.id,
        name: workflow.name,
        description: workflow.description,
        status: workflow.status,
        nodes: JSON.parse(workflow.nodes),
        edges: JSON.parse(workflow.edges),
        variables: JSON.parse(workflow.variables),
        tags: JSON.parse(workflow.tags),
        createdAt: new Date(workflow.created_at),
        updatedAt: new Date(workflow.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { name, description, status, nodes, edges, variables, tags } = req.body;
    
    const existing = db.prepare('SELECT * FROM workflows WHERE id = ?').get(req.params.id) as any;
    if (!existing) {
      return next(ApiError.notFound('工作流不存在'));
    }
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (status !== undefined) { updates.push('status = ?'); values.push(status); }
    if (nodes !== undefined) { updates.push('nodes = ?'); values.push(JSON.stringify(nodes)); }
    if (edges !== undefined) { updates.push('edges = ?'); values.push(JSON.stringify(edges)); }
    if (variables !== undefined) { updates.push('variables = ?'); values.push(JSON.stringify(variables)); }
    if (tags !== undefined) { updates.push('tags = ?'); values.push(JSON.stringify(tags)); }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.params.id);
    
    db.prepare(`UPDATE workflows SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    
    const workflow = db.prepare('SELECT * FROM workflows WHERE id = ?').get(req.params.id) as any;
    
    res.json({
      success: true,
      data: {
        id: workflow.id,
        name: workflow.name,
        description: workflow.description,
        status: workflow.status,
        nodes: JSON.parse(workflow.nodes),
        edges: JSON.parse(workflow.edges),
        variables: JSON.parse(workflow.variables),
        tags: JSON.parse(workflow.tags),
        createdAt: new Date(workflow.created_at),
        updatedAt: new Date(workflow.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    
    const existing = db.prepare('SELECT * FROM workflows WHERE id = ?').get(req.params.id);
    if (!existing) {
      return next(ApiError.notFound('工作流不存在'));
    }
    
    db.prepare('DELETE FROM workflow_executions WHERE workflow_id = ?').run(req.params.id);
    db.prepare('DELETE FROM workflows WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '工作流已删除' });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/executions', (req: Request, res: Response) => {
  const db = getDatabase();
  const executions = db.prepare(
    'SELECT * FROM workflow_executions WHERE workflow_id = ? ORDER BY started_at DESC'
  ).all(req.params.id);
  
  const formatted = executions.map((exec: any) => ({
    id: exec.id,
    workflowId: exec.workflow_id,
    status: exec.status,
    inputs: JSON.parse(exec.inputs),
    outputs: exec.outputs ? JSON.parse(exec.outputs) : null,
    logs: JSON.parse(exec.logs),
    startedAt: new Date(exec.started_at),
    endedAt: exec.ended_at ? new Date(exec.ended_at) : null,
    error: exec.error,
  }));
  
  res.json({ success: true, data: formatted });
});

export { router as workflowRoutes };