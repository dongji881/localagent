/**
 * 设置路由
 * 处理系统设置的读取和更新
 */

import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../database';
import { ApiError } from '../middleware/errorHandler';
import { Settings } from '@localagent/shared';

const router = Router();

const DEFAULT_SETTINGS: Settings = {
  system: {
    theme: 'dark',
    language: 'zh-CN',
    port: 3001,
    autoStart: false,
    enableNotifications: true,
    logLevel: 'info',
  },
  apiKeys: [],
  security: {
    enableSandbox: true,
    sandboxPermissions: {
      filesystem: true,
      network: true,
      terminal: false,
    },
    allowedIPs: [],
  },
  plugins: [],
};

router.get('/', (_req: Request, res: Response) => {
  const db = getDatabase();
  const settingsRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('settings') as any;
  
  let settings: Settings;
  if (settingsRow) {
    settings = JSON.parse(settingsRow.value);
  } else {
    settings = DEFAULT_SETTINGS;
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
      'settings',
      JSON.stringify(settings)
    );
  }
  
  const safeSettings = {
    ...settings,
    apiKeys: settings.apiKeys.map(key => ({
      ...key,
      apiKey: key.apiKey ? '***' + key.apiKey.slice(-4) : '',
    })),
  };
  
  res.json({ success: true, data: safeSettings });
});

router.put('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const updates = req.body;
    
    const settingsRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('settings') as any;
    let currentSettings: Settings = settingsRow ? JSON.parse(settingsRow.value) : DEFAULT_SETTINGS;
    
    if (updates.system) {
      currentSettings.system = { ...currentSettings.system, ...updates.system };
    }
    
    if (updates.apiKeys) {
      currentSettings.apiKeys = updates.apiKeys;
    }
    
    if (updates.security) {
      currentSettings.security = { ...currentSettings.security, ...updates.security };
    }
    
    if (updates.plugins) {
      currentSettings.plugins = updates.plugins;
    }
    
    db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)').run(
      'settings',
      JSON.stringify(currentSettings)
    );
    
    res.json({ success: true, message: '设置已更新' });
  } catch (error) {
    next(error);
  }
});

router.post('/api-keys', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDatabase();
    const { provider, apiKey, baseUrl } = req.body;
    
    if (!provider || !apiKey) {
      return next(ApiError.badRequest('提供商和API密钥不能为空'));
    }
    
    const settingsRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('settings') as any;
    let settings: Settings = settingsRow ? JSON.parse(settingsRow.value) : DEFAULT_SETTINGS;
    
    const existingIndex = settings.apiKeys.findIndex(key => key.provider === provider);
    const newKeyConfig = { provider, apiKey, baseUrl, enabled: true };
    
    if (existingIndex >= 0) {
      settings.apiKeys[existingIndex] = newKeyConfig;
    } else {
      settings.apiKeys.push(newKeyConfig);
    }
    
    db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)').run(
      'settings',
      JSON.stringify(settings)
    );
    
    res.json({ success: true, message: 'API密钥已保存' });
  } catch (error) {
    next(error);
  }
});

router.post('/backup', (_req: Request, res: Response) => {
  const db = getDatabase();
  
  const agents = db.prepare('SELECT * FROM agents').all();
  const workflows = db.prepare('SELECT * FROM workflows').all();
  const tools = db.prepare('SELECT * FROM tools').all();
  const settings = db.prepare('SELECT * FROM settings').all();
  
  const backup = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    data: { agents, workflows, tools, settings },
  };
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=localagent-backup-${Date.now()}.json`);
  res.json(backup);
});

export { router as settingsRoutes };