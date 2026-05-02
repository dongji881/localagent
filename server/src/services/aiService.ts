/**
 * AI 服务
 * 统一处理各种大模型的 API 调用
 */

import OpenAI from 'openai';
import { getDatabase } from '../database';
import { logger } from '../utils/logger';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface StreamChatOptions {
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  onChunk: (chunk: string) => void;
}

interface APIKeyConfig {
  provider: string;
  apiKey: string;
  baseUrl?: string;
  enabled: boolean;
}

const getAPIKeyForModel = (model: string): APIKeyConfig | null => {
  const db = getDatabase();
  const settingsRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('settings') as any;
  
  if (!settingsRow) return null;
  
  const settings = JSON.parse(settingsRow.value);
  const providerMap: Record<string, string> = {
    'mimo-2.5-pro': 'mimo',
    'deepseek-v3': 'deepseek',
    'qwen-3': 'qwen',
    'gpt-4': 'openai',
    'gpt-3.5-turbo': 'openai',
    'claude-3-opus': 'anthropic',
    'claude-3-sonnet': 'anthropic',
  };
  
  const provider = providerMap[model] || 'custom';
  const apiKeyConfig = settings.apiKeys.find(
    (key: APIKeyConfig) => key.provider === provider && key.enabled
  );
  
  return apiKeyConfig || null;
};

const getBaseURL = (provider: string, customBaseUrl?: string): string => {
  if (customBaseUrl) return customBaseUrl;
  
  const baseUrls: Record<string, string> = {
    'mimo': 'https://api.mimo.ai/v1',
    'deepseek': 'https://api.deepseek.com/v1',
    'qwen': 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    'openai': 'https://api.openai.com/v1',
    'anthropic': 'https://api.anthropic.com/v1',
  };
  
  return baseUrls[provider] || 'https://api.openai.com/v1';
};

export const streamChat = async (options: StreamChatOptions): Promise<void> => {
  const { model, messages, systemPrompt, temperature = 0.7, maxTokens = 4096, onChunk } = options;
  
  const apiKeyConfig = getAPIKeyForModel(model);
  
  if (!apiKeyConfig) {
    throw new Error(`未找到模型 ${model} 的 API 密钥配置`);
  }
  
  const baseURL = getBaseURL(apiKeyConfig.provider, apiKeyConfig.baseUrl);
  
  const openai = new OpenAI({
    apiKey: apiKeyConfig.apiKey,
    baseURL: baseURL,
  });
  
  const allMessages: ChatMessage[] = [];
  if (systemPrompt) {
    allMessages.push({ role: 'system', content: systemPrompt });
  }
  allMessages.push(...messages);
  
  try {
    const stream = await openai.chat.completions.create({
      model: model,
      messages: allMessages,
      temperature: temperature,
      max_tokens: maxTokens,
      stream: true,
    });
    
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error: any) {
    logger.error('AI 调用失败:', error.message);
    throw new Error(`AI 调用失败: ${error.message}`);
  }
};

export const chat = async (
  model: string,
  messages: ChatMessage[],
  systemPrompt?: string,
  temperature?: number,
  maxTokens?: number
): Promise<string> => {
  let fullContent = '';
  
  await streamChat({
    model,
    messages,
    systemPrompt,
    temperature,
    maxTokens,
    onChunk: (chunk) => {
      fullContent += chunk;
    },
  });
  
  return fullContent;
};