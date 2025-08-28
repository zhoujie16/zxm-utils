/**
 * zxm-utils 主入口文件
 */

// 导出 SPM 工具
export { SPM } from './spm';
export { Base64 } from './spm/base64';
export type { 
  SPMConfig, 
  TrackEvent, 
  ErrorInfo,
  SpmData,
  SpmType,
  Platform,
  Environment
} from './spm';

// 版本信息
export const version = '1.0.0';
