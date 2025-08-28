/**
 * SPM 相关类型定义
 */

// 环境类型
export type Environment = 'dev' | 'test' | 'prod';

// 打点类型
export type SpmType = 'spm' | 'log' | 'err';

// 平台类型
export type Platform = 'browser' | 'node' | 'unknown';

// SPM 配置接口
export interface SPMConfig {
  /** 环境设置 */
  env?: Environment;
  /** 打点服务器URL */
  baseUrl?: string;
  /** 是否启用调试模式 */
  debug?: boolean;
  /** 自定义UUID */
  customUUID?: string;
}

// 打点数据接口
export interface SpmData {
  /** SPM 标识 */
  spm: string;
  /** 用户唯一标识 */
  uuid: string;
  /** 打点类型 */
  type: SpmType;
  /** 页面地址 */
  page: string;
  /** 打点时间戳 */
  log_time: number;
  /** 附加数据 */
  log_data: string;
  /** User Agent 用户代理信息 */
  ua: string;
}

// 事件追踪接口
export interface TrackEvent {
  [key: string]: any;
}



// 错误监控接口
export interface ErrorInfo {
  /** 错误消息 */
  message?: string;
  /** 错误堆栈 */
  stack?: string;
  /** 错误文件 */
  filename?: string;
  /** 错误行号 */
  lineno?: number;
  /** 错误列号 */
  colno?: number;
  /** 错误类型 */
  type?: string;
  /** 自定义错误数据 */
  [key: string]: any;
}
