/**
 * SPM 工具函数
 */

import { v4 as uuidv4 } from 'uuid';
import { Base64 } from './base64';
import type { 
  SPMConfig, 
  TrackEvent, 
  ErrorInfo,
  SpmData,
  SpmType,
  Platform,
  Environment
} from './types';



/**
 * SPM 工具类
 */
export class SPM {
  private static instance: SPM;
  private env: Environment = 'dev';
  private baseUrl: string = 'https://p.abczzz.cn/spm/spm';
  private debug: boolean = false;
  private customUUID?: string;

  private constructor() {}

  /**
   * 获取 SPM 实例（单例模式）
   */
  static getInstance(): SPM {
    if (!SPM.instance) {
      SPM.instance = new SPM();
    }
    return SPM.instance;
  }

  /**
   * 初始化 SPM
   * @param config SPM 配置
   */
  static init(config: SPMConfig = {}): void {
    const instance = SPM.getInstance();
    
    if (config.env) {
      instance.env = config.env;
    }
    if (config.baseUrl) {
      instance.baseUrl = config.baseUrl;
    }
    if (config.debug !== undefined) {
      instance.debug = config.debug;
    }
    if (config.customUUID) {
      instance.customUUID = config.customUUID;
    }
  }

  /**
   * 设置环境
   * @param env 环境类型
   */
  static setEnv(env: Environment): void {
    SPM.getInstance().env = env;
  }

  /**
   * 设置打点服务器URL
   * @param url 服务器URL
   */
  static setUrl(url: string): void {
    SPM.getInstance().baseUrl = url;
  }

  /**
   * 事件追踪
   * @param spm SPM 标识
   * @param properties 事件属性
   * @param type 打点类型
   */
  static track(spm: string, properties?: TrackEvent, type: SpmType = 'spm'): void {
    const instance = SPM.getInstance();
    instance.spm(spm, properties || {}, type);
  }



  /**
   * 错误监控
   * @param spm SPM 标识
   * @param errorInfo 错误信息
   */
  static error(spm: string, errorInfo: ErrorInfo): void {
    const instance = SPM.getInstance();
    instance.spm(spm, errorInfo, 'err');
  }

  /**
   * 生成 UUID
   */
  private generateUUID(): string {
    return uuidv4();
  }

  /**
   * 获取或生成 UUID
   */
  private getUUID(): string {
    if (this.customUUID) {
      return this.customUUID;
    }

    let uuid = '';
    const storageKey = 'zxm_spm_uuid';

    try {
      if (this.isBrowser()) {
        uuid = localStorage.getItem(storageKey) || '';
      }
    } catch (error) {
      console.warn('SPM: 读取存储失败', error);
    }

    if (!uuid) {
      uuid = this.generateUUID();
      
      try {
        if (this.isBrowser()) {
          localStorage.setItem(storageKey, uuid);
        }
      } catch (error) {
        console.warn('SPM: 保存存储失败', error);
      }
    }

    return uuid;
  }

  /**
   * 编码参数
   */
  private encodeParams(type: SpmType, spm: string, logData: any): string {
    const spmData: SpmData = {
      spm,
      uuid: this.getUUID(),
      type,
      page: this.getHref(),
      log_time: new Date().getTime(),
      log_data: JSON.stringify(logData || {}),
      ua: this.getUserAgent()
    };

    const params = Base64.encode(encodeURIComponent(JSON.stringify(spmData)))
      .split('')
      .reverse()
      .join('');

    if (this.debug || this.env === 'dev') {
      console.log('SPM 打点数据:', JSON.stringify(spmData, null, 2));
    }

    return params;
  }

  /**
   * 判断是否为浏览器环境
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && 
           typeof XMLHttpRequest !== 'undefined' &&
           Object.prototype.toString.call(XMLHttpRequest) === '[object Function]';
  }



  /**
   * 判断是否为 Node.js 环境
   */
  private isNode(): boolean {
    return typeof globalThis !== 'undefined' && 
           (globalThis as any).process !== undefined && 
           Object.prototype.toString.call((globalThis as any).process) === '[object process]';
  }

  /**
   * 获取 User Agent 信息
   */
  private getUserAgent(): string {
    try {
      if (this.isBrowser() && navigator && navigator.userAgent) {
        return navigator.userAgent;
      }
    } catch (error) {
      console.warn('SPM: 获取 User Agent 失败', error);
    }
    
    return '';
  }

  /**
   * 获取当前页面地址
   */
  private getHref(): string {
    try {
      if (this.isBrowser()) {
        return window.location.href;
      }
    } catch (error) {
      console.warn('SPM: 获取页面地址失败', error);
    }
    
    return '';
  }



  /**
   * 浏览器发送请求
   */
  private sendSpmBrowser(params: string): void {
    const data = JSON.stringify({ p: params });
    
    // 优先使用 sendBeacon (最适合分析数据发送)
    if (this.trySendBeacon(data)) {
      return;
    }
    
    // 其次尝试 fetch API
    if (this.tryFetch(data)) {
      return;
    }
    
    // 再次尝试 XMLHttpRequest
    if (this.tryXMLHttpRequest(data)) {
      return;
    }
    
    // 最后使用图片像素方案（仅用于小数据量）
    this.tryImagePixel(params);
  }

  /**
   * 尝试使用 sendBeacon 发送
   */
  private trySendBeacon(data: string): boolean {
    try {
      if (navigator && navigator.sendBeacon) {
        const success = navigator.sendBeacon(this.baseUrl, data);
        if (success) {
          if (this.debug) {
            console.log('SPM: 使用 sendBeacon 发送成功');
          }
          return true;
        }
      }
    } catch (error) {
      if (this.debug) {
        console.warn('SPM: sendBeacon 发送失败', error);
      }
    }
    return false;
  }

  /**
   * 尝试使用 fetch API 发送
   */
  private tryFetch(data: string): boolean {
    try {
      if (typeof fetch !== 'undefined') {
        fetch(this.baseUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: data,
          keepalive: true, // 确保页面卸载时请求能完成
        }).catch(error => {
          if (this.debug) {
            console.warn('SPM: fetch 发送失败', error);
          }
        });
        
        if (this.debug) {
          console.log('SPM: 使用 fetch 发送');
        }
        return true;
      }
    } catch (error) {
      if (this.debug) {
        console.warn('SPM: fetch API 不可用', error);
      }
    }
    return false;
  }

  /**
   * 尝试使用 XMLHttpRequest 发送
   */
  private tryXMLHttpRequest(data: string): boolean {
    try {
      if (typeof XMLHttpRequest !== 'undefined') {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', this.baseUrl);
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onload = () => {
          if (this.debug && xhr.status >= 200 && xhr.status < 300) {
            console.log('SPM: XMLHttpRequest 发送成功');
          }
        };
        
        xhr.onerror = () => {
          if (this.debug) {
            console.warn('SPM: XMLHttpRequest 发送失败');
          }
        };
        
        xhr.send(data);
        
        if (this.debug) {
          console.log('SPM: 使用 XMLHttpRequest 发送');
        }
        return true;
      }
    } catch (error) {
      if (this.debug) {
        console.warn('SPM: XMLHttpRequest 不可用', error);
      }
    }
    return false;
  }

  /**
   * 最后备用方案：使用图片像素发送（仅适用于小数据）
   */
  private tryImagePixel(params: string): void {
    try {
      // 检查 URL 长度，避免超过浏览器限制
      const url = `${this.baseUrl}?p=${encodeURIComponent(params)}`;
      
      if (url.length > 2048) {
        if (this.debug) {
          console.error('SPM: 所有发送方式都失败，且数据过大无法使用图片方式');
        }
        return;
      }
      
      const img = new Image();
      
      // 设置超时清理
      const timeoutId = setTimeout(() => {
        if (this.debug) {
          console.warn('SPM: 图片发送超时');
        }
      }, 5000);
      
      img.onload = () => {
        clearTimeout(timeoutId);
        if (this.debug) {
          console.log('SPM: 图片方式发送成功');
        }
      };
      
      img.onerror = () => {
        clearTimeout(timeoutId);
        if (this.debug) {
          console.error('SPM: 图片方式发送失败');
        }
      };
      
      // 设置 src 触发请求
      img.src = url;
      
      if (this.debug) {
        console.log('SPM: 使用图片像素发送（备用方案）');
      }
      
    } catch (error) {
      if (this.debug) {
        console.error('SPM: 图片方式发送异常', error);
      }
    }
  }

  /**
   * 发送 SPM 数据
   */
  private sendSpm(params: string): void {
    setTimeout(() => {
      try {
        if (this.isBrowser()) {
          this.sendSpmBrowser(params);
        } else {
          if (this.debug) {
            console.warn('SPM: 未知环境，无法发送数据');
          }
        }
      } catch (error) {
        if (this.debug) {
          console.error('SPM: 发送数据异常', error);
        }
      }
    }, 0);
  }

  /**
   * 打点核心方法
   * @param spm SPM 标识
   * @param logData 打点数据
   * @param type 打点类型
   */
  private spm(spm: string, logData: any, type: SpmType): void {
    if (!spm) {
      if (this.debug) {
        console.warn('SPM: spm 标识不能为空');
      }
      return;
    }

    if (spm.split('.').length === 1) {
      if (this.debug) {
        console.warn('SPM: spm 标识格式不正确，应为 A.B.C.D.E 格式');
      }
      return;
    }

    const params = this.encodeParams(type, spm, logData);
    this.sendSpm(params);
  }

  /**
   * 打点（通用类型）
   * @param spm SPM 标识
   * @param logData 打点数据
   * @param type 打点类型
   */
  static spm(spm: string, logData?: any, type: SpmType = 'spm'): void {
    SPM.getInstance().spm(spm, logData, type);
  }

  /**
   * 打点（错误类型）
   * @param spm SPM 标识
   * @param logData 错误数据
   */
  static spmErr(spm: string, logData?: any): void {
    SPM.getInstance().spm(spm, logData, 'err');
  }

  /**
   * 打点（日志类型）
   * @param spm SPM 标识
   * @param logData 日志数据
   */
  static spmLog(spm: string, logData?: any): void {
    SPM.getInstance().spm(spm, logData, 'log');
  }
}

// 导出类型
export type { 
  SPMConfig, 
  TrackEvent, 
  ErrorInfo,
  SpmData,
  SpmType,
  Platform,
  Environment
};
