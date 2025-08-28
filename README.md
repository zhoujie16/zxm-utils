# zxm-utils

前端常用工具库，集成 SPM 埋点、Base64 编码等实用工具。

## 📦 安装

```bash
npm install zxm-utils
```

## 🚀 使用

### SPM 埋点工具

支持浏览器环境使用。

```typescript
import { SPM } from 'zxm-utils';

// 初始化配置
SPM.init({
  env: 'prod',                    // 环境：dev | test | prod
  baseUrl: 'https://api.example.com/spm',  // 埋点服务器地址
  debug: false,                   // 是否开启调试模式
  customUUID: 'custom-user-id'    // 自定义用户标识（可选）
});

// 设置环境
SPM.setEnv('prod');

// 设置服务器地址
SPM.setUrl('https://your-spm-server.com');

// 事件追踪
SPM.track('home.banner.click.button.submit', {
  buttonId: 'submit-btn',
  userId: '12345',
  timestamp: Date.now()
});

// 错误监控
SPM.error('home.error.js.runtime.exception', {
  message: 'Uncaught TypeError',
  stack: 'Error stack trace...',
  filename: 'app.js',
  lineno: 42,
  colno: 15
});

// 通用打点方法
SPM.spm('custom.event.action.click.button', { data: 'any' }, 'spm');
SPM.spmLog('system.log.user.login.success', { userId: '123' });
SPM.spmErr('system.error.api.request.failed', { error: 'Network Error' });
```

### Base64 工具

```typescript
import { Base64 } from 'zxm-utils';

// 编码
const encoded = Base64.encode('Hello World');
console.log(encoded); // SGVsbG8gV29ybGQ=

// 解码
const decoded = Base64.decode(encoded);
console.log(decoded); // Hello World

// 支持中文
const chineseEncoded = Base64.encode('你好世界');
const chineseDecoded = Base64.decode(chineseEncoded);
```

## 📚 API 文档

### SPM 类

#### 初始化方法
- `SPM.init(config?: SPMConfig)` - 初始化 SPM 配置
- `SPM.setEnv(env: Environment)` - 设置环境
- `SPM.setUrl(url: string)` - 设置埋点服务器地址

#### 埋点方法
- `SPM.track(spm: string, properties?: TrackEvent, type?: SpmType)` - 事件追踪
- `SPM.error(spm: string, errorInfo: ErrorInfo)` - 错误监控

#### 通用打点方法
- `SPM.spm(spm: string, logData?: any, type?: SpmType)` - 通用打点
- `SPM.spmLog(spm: string, logData?: any)` - 日志类型打点
- `SPM.spmErr(spm: string, logData?: any)` - 错误类型打点

### Base64 类

- `Base64.encode(input: string): string` - Base64 编码
- `Base64.decode(input: string): string` - Base64 解码

### 类型定义

```typescript
// 环境类型
type Environment = 'dev' | 'test' | 'prod';

// 打点类型
type SpmType = 'spm' | 'log' | 'err';

// SPM 配置
interface SPMConfig {
  env?: Environment;
  baseUrl?: string;
  debug?: boolean;
  customUUID?: string;
}

// 其他类型请参考源码中的类型定义
```

## 🔧 特性

- ✅ **浏览器支持**: 专注浏览器环境，轻量高效
- ✅ **TypeScript**: 完整的类型定义和智能提示
- ✅ **轻量级**: 最小化依赖，包体积小
- ✅ **易用性**: 简单的 API 设计，快速集成
- ✅ **容错性**: 完善的错误处理和降级策略
- ✅ **调试模式**: 开发环境下的详细日志输出
- ✅ **智能检测**: 自动收集 User Agent、页面地址等环境信息

## 🔧 开发

```bash
# 安装依赖
npm install

# 开发模式（监听文件变化）
npm run dev

# 构建生产版本
npm run build

# 运行测试
npm run test

# 发布到 NPM
npm publish
```

## 📦 构建产物

- `dist/index.cjs.js` - CommonJS 格式（Node.js）
- `dist/index.esm.js` - ES Module 格式（现代打包工具）
- `dist/index.umd.js` - UMD 格式（浏览器直接使用）
- `dist/index.d.ts` - TypeScript 类型定义

## 📄 License

MIT
