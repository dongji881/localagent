/**
 * API 路由入口
 * 汇总所有路由模块
 */

import { Router } from 'express';
import { agentRoutes } from './agents';
import { workflowRoutes } from './workflows';
import { toolRoutes } from './tools';
import { chatRoutes } from './chat';
import { settingsRoutes } from './settings';

const router = Router();

router.use('/agents', agentRoutes);
router.use('/workflows', workflowRoutes);
router.use('/tools', toolRoutes);
router.use('/chat', chatRoutes);
router.use('/settings', settingsRoutes);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export { router as apiRouter };