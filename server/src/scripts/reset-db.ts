/**
 * 数据库重置脚本
 * 用于开发环境重置数据库
 */

import { initDatabase, closeDatabase, getDatabase } from '../database';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

const resetDatabase = async () => {
  try {
    const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'localagent.db');
    
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
      logger.info('已删除旧数据库文件');
    }
    
    const walPath = dbPath + '-wal';
    const shmPath = dbPath + '-shm';
    
    if (fs.existsSync(walPath)) {
      fs.unlinkSync(walPath);
    }
    
    if (fs.existsSync(shmPath)) {
      fs.unlinkSync(shmPath);
    }
    
    await initDatabase();
    logger.info('数据库重置完成');
    
    closeDatabase();
  } catch (error) {
    logger.error('数据库重置失败:', error);
    process.exit(1);
  }
};

resetDatabase();