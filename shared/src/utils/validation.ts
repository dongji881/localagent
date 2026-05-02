/**
 * 验证工具函数
 * 提供常用的数据验证功能
 */

/** 验证邮箱格式 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/** 验证URL格式 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/** 验证温度参数 (0-2) */
export function isValidTemperature(temp: number): boolean {
  return temp >= 0 && temp <= 2;
}

/** 验证最大token数 */
export function isValidMaxTokens(tokens: number): boolean {
  return tokens > 0 && tokens <= 128000;
}

/** 验证IP地址格式 */
export function isValidIP(ip: string): boolean {
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Regex.test(ip)) return false;
  
  const parts = ip.split('.');
  return parts.every(part => {
    const num = parseInt(part, 10);
    return num >= 0 && num <= 255;
  });
}

/** 验证端口号 */
export function isValidPort(port: number): boolean {
  return port > 0 && port <= 65535;
}

/** 验证JSON格式 */
export function isValidJSON(str: string): boolean {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

/** 验证非空字符串 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** 验证数组非空 */
export function isNonEmptyArray<T>(value: unknown): value is T[] {
  return Array.isArray(value) && value.length > 0;
}