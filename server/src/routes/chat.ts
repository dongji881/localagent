/**
 * 聊天路由
 * 处理消息发送和会话管理
 */

import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../database';
import { ApiError } from '../middleware/errorHandler';
import { generateId } from '@localagent/shared';
import { streamChat } from '../services/aiService';

const router = Router();

router.get('/conversations', (_req: Request, res: Response) => {
  const db = getDatabase();
  const conversations = db.prepare(
    'SELECT * FROM conversations ORDER BY updated_at DESC'
  ).all();
  
  const formatted = conversations.map((conv: any) => ({
    id: conv.id,
    title: conv.title,
    agentId: conv.agent_id,
    messageCount: conv.message_count,
    lastMessage: conv.last_message,
    createdAt: new Date(conv.created_at),
    updatedAt: new Date(conv.updated_at),
  }));
  
  res.json({ success: true, data: formatted });
});

router.get('/conversations/:id', (req: Request, res: Response, next: NextFunction) => {
  const db = getDatabase();
  const conversation = db.prepare(
    'SELECT * FROM conversations WHERE id = ?'
  ).get(req.params.id) as any;
  
  if (!conversation) {
    return next(ApiError.notFound('会话不存在'));
  }
  
  const messages = db.prepare(
    'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
  ).all(req.params.id);
  
  const formattedMessages = messages.map((msg: any) => ({
    id: msg.id,
    conversationId: msg.conversation_id,
    role: msg.role,
    content: msg.content,
    status: msg.status,
    attachments: JSON.parse(msg.attachments),
    toolCalls: JSON.parse(msg.tool_calls),
    toolCallId: msg.tool_call_id,
    metadata: JSON.parse(msg.metadata),
    createdAt: new Date(msg.created_at),
  }));
  
  res.json({
    success: true,
    data: {
      id: conversation.id,
      title: conversation.title,
      agentId: conversation.agent_id,
      messageCount: conversation.message_count,
      lastMessage: conversation.last_message,
      messages: formattedMessages,
      createdAt: new Date(conversation.created_at),
      updatedAt: new Date(conversation.updated_at),
    },
  });
});

router.post('/conversations', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { title, agentId } = req.body;
    
    if (!agentId) {
      return next(ApiError.badRequest('智能体ID不能为空'));
    }
    
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId) as any;
    if (!agent) {
      return next(ApiError.notFound('智能体不存在'));
    }
    
    const id = generateId();
    
    db.prepare(`
      INSERT INTO conversations (id, title, agent_id)
      VALUES (?, ?, ?)
    `).run(id, title || '新对话', agentId);
    
    const conversation = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id) as any;
    
    res.status(201).json({
      success: true,
      data: {
        id: conversation.id,
        title: conversation.title,
        agentId: conversation.agent_id,
        messageCount: conversation.message_count,
        lastMessage: conversation.last_message,
        createdAt: new Date(conversation.created_at),
        updatedAt: new Date(conversation.updated_at),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/messages', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { conversationId, content } = req.body;
    
    if (!conversationId || !content) {
      return next(ApiError.badRequest('会话ID和消息内容不能为空'));
    }
    
    const conversation = db.prepare(
      'SELECT c.*, a.config as agent_config FROM conversations c JOIN agents a ON c.agent_id = a.id WHERE c.id = ?'
    ).get(conversationId) as any;
    
    if (!conversation) {
      return next(ApiError.notFound('会话不存在'));
    }
    
    const userMessageId = generateId();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content)
      VALUES (?, ?, 'user', ?)
    `).run(userMessageId, conversationId, content);
    
    db.prepare(`
      UPDATE conversations 
      SET message_count = message_count + 1, 
          last_message = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(content.substring(0, 100), conversationId);
    
    const history = db.prepare(
      'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
    ).all(conversationId) as any[];
    
    const agentConfig = JSON.parse(conversation.agent_config);
    
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    const assistantMessageId = generateId();
    let fullContent = '';
    
    try {
      await streamChat({
        model: agentConfig.model,
        messages: history.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
        })),
        systemPrompt: agentConfig.systemPrompt,
        temperature: agentConfig.temperature,
        maxTokens: agentConfig.maxTokens,
        onChunk: (chunk: string) => {
          fullContent += chunk;
          res.write(`data: ${JSON.stringify({ content: chunk, done: false })}\n\n`);
        },
      });
    } catch (streamError: any) {
      const errorMsg = streamError.message || 'AI 调用失败';
      res.write(`data: ${JSON.stringify({ content: `\n\n❌ 错误: ${errorMsg}`, done: false })}\n\n`);
      
      db.prepare(`
        INSERT INTO messages (id, conversation_id, role, content, status)
        VALUES (?, ?, 'assistant', ?, 'error')
      `).run(assistantMessageId, conversationId, `错误: ${errorMsg}`);
      
      res.write(`data: ${JSON.stringify({ id: assistantMessageId, content: '', done: true, error: errorMsg })}\n\n`);
      res.end();
      return;
    }
    
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, status)
      VALUES (?, ?, 'assistant', ?, 'sent')
    `).run(assistantMessageId, conversationId, fullContent);
    
    db.prepare(`
      UPDATE conversations 
      SET message_count = message_count + 1,
          last_message = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(fullContent.substring(0, 100), conversationId);
    
    res.write(`data: ${JSON.stringify({ id: assistantMessageId, content: '', done: true })}\n\n`);
    res.end();
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    }
  }
});

router.delete('/conversations/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    
    const existing = db.prepare('SELECT * FROM conversations WHERE id = ?').get(req.params.id);
    if (!existing) {
      return next(ApiError.notFound('会话不存在'));
    }
    
    db.prepare('DELETE FROM messages WHERE conversation_id = ?').run(req.params.id);
    db.prepare('DELETE FROM conversations WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '会话已删除' });
  } catch (error) {
    next(error);
  }
});

export { router as chatRoutes };