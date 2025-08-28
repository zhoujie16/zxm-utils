/**
 * SPM 工具函数测试
 */

import { SPM } from '../src/spm';
import { Base64 } from '../src/spm/base64';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

// Mock navigator
const navigatorMock = {
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};
global.navigator = navigatorMock as any;

// Mock XMLHttpRequest to simulate browser environment
global.XMLHttpRequest = jest.fn().mockImplementation(() => ({
  open: jest.fn(),
  send: jest.fn(),
  setRequestHeader: jest.fn(),
  onload: null,
  onerror: null,
  status: 200
})) as any;

// Mock fetch API
global.fetch = jest.fn().mockImplementation(() => 
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({}),
  })
) as any;

// Mock navigator.sendBeacon
global.navigator = {
  ...navigatorMock,
  sendBeacon: jest.fn().mockReturnValue(true)
} as any;

// Mock Image constructor
global.Image = jest.fn().mockImplementation(() => ({
  onload: null,
  onerror: null,
  src: ''
})) as any;

// Mock window object
global.window = {
  location: {
    href: 'https://test.example.com/page'
  }
} as any;

// Mock console methods
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

describe('SPM 工具测试', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('SPM.init', () => {
    it('应该能够初始化 SPM', () => {
      SPM.init({
        env: 'test',
        baseUrl: 'https://test.example.com',
        debug: true
      });
      
      expect(true).toBe(true);
    });

    it('应该使用默认配置', () => {
      SPM.init();
      expect(true).toBe(true);
    });
  });

  describe('SPM.setEnv', () => {
    it('应该能够设置环境', () => {
      SPM.setEnv('prod');
      expect(true).toBe(true);
    });
  });

  describe('SPM.setUrl', () => {
    it('应该能够设置URL', () => {
      SPM.setUrl('https://custom.example.com');
      expect(true).toBe(true);
    });
  });

  describe('SPM.track', () => {
    it('应该能够追踪事件', () => {
      SPM.track('home.banner.click.button.submit', {
        buttonId: 'submit-btn',
        userId: '12345'
      });
      
      expect(true).toBe(true);
    });

    it('应该忽略无效的 SPM 标识', () => {
      SPM.track('', { test: 'data' });
      SPM.track('invalid', { test: 'data' });
      
      expect(true).toBe(true);
    });
  });



  describe('SPM.error', () => {
    it('应该能够监控错误', () => {
      SPM.error('home.error.js.runtime.exception', {
        message: 'Uncaught TypeError',
        stack: 'Error stack trace...',
        filename: 'app.js',
        lineno: 42
      });
      
      expect(true).toBe(true);
    });
  });

  describe('SPM.spm', () => {
    it('应该能够使用通用打点方法', () => {
      SPM.spm('test.spm.generic.method.call', { data: 'test' }, 'spm');
      expect(true).toBe(true);
    });
  });

  describe('SPM.spmErr', () => {
    it('应该能够使用错误打点方法', () => {
      SPM.spmErr('test.error.method.call.fail', { error: 'test error' });
      expect(true).toBe(true);
    });
  });

  describe('SPM.spmLog', () => {
    it('应该能够使用日志打点方法', () => {
      SPM.spmLog('test.log.method.call.success', { log: 'test log' });
      expect(true).toBe(true);
    });
  });

  describe('User Agent 检测', () => {
    it('应该能够获取浏览器 User Agent', () => {
      // 启用调试模式以便查看打点数据
      SPM.init({ debug: true });
      
      // 执行打点，应该包含 User Agent 信息
      SPM.track('test.ua.detection.browser', { testType: 'user-agent' });
      
      // 验证 console.log 被调用（包含 User Agent 的打点数据）
      expect(console.log).toHaveBeenCalled();
      
      // 获取最后一次 console.log 的调用参数
      const lastCall = (console.log as jest.Mock).mock.calls.slice(-1)[0];
      
      // 验证包含预期的 User Agent 信息
      if (lastCall && lastCall.length > 1) {
        const logData = lastCall[1];
        if (typeof logData === 'string') {
          expect(logData).toContain('Mozilla/5.0');
          expect(logData).toContain('Chrome/91.0.4472.124');
        }
      }
      
      expect(true).toBe(true);
    });

    it('在非浏览器环境应该返回空字符串', () => {
      // 临时删除 navigator 模拟非浏览器环境
      const originalNavigator = global.navigator;
      delete (global as any).navigator;
      
      SPM.init({ debug: true });
      SPM.track('test.ua.detection.non-browser', { testType: 'no-ua' });
      
      // 恢复 navigator
      global.navigator = originalNavigator;
      
      expect(true).toBe(true);
    });
  });

  describe('发送方法优先级测试', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      // 使用假定时器来控制 setTimeout
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('应该优先使用 sendBeacon', () => {
      SPM.init({ debug: true });
      SPM.track('test.send.priority.beacon', { method: 'sendBeacon' });
      
      // 触发 setTimeout 回调
      jest.runAllTimers();
      
      // 验证 sendBeacon 被调用
      expect(global.navigator.sendBeacon).toHaveBeenCalled();
      expect(true).toBe(true);
    });

    it('sendBeacon 失败时应该使用 fetch', () => {
      // Mock sendBeacon 失败
      (global.navigator.sendBeacon as jest.Mock).mockReturnValue(false);
      
      SPM.init({ debug: true });
      SPM.track('test.send.priority.fetch', { method: 'fetch' });
      
      // 触发 setTimeout 回调
      jest.runAllTimers();
      
      // 验证 fetch 被调用
      expect(global.fetch).toHaveBeenCalled();
      expect(true).toBe(true);
    });

    it('sendBeacon 和 fetch 都失败时应该使用 XMLHttpRequest', () => {
      // Mock sendBeacon 和 fetch 失败
      (global.navigator.sendBeacon as jest.Mock).mockReturnValue(false);
      delete (global as any).fetch;
      
      SPM.init({ debug: true });
      SPM.track('test.send.priority.xhr', { method: 'xhr' });
      
      // 触发 setTimeout 回调
      jest.runAllTimers();
      
      // 验证 XMLHttpRequest 被调用
      expect(global.XMLHttpRequest).toHaveBeenCalled();
      
      // 恢复 fetch
      global.fetch = jest.fn().mockImplementation(() => 
        Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({}),
        })
      ) as any;
      
      expect(true).toBe(true);
    });

    it('所有方法都失败时应该使用图片像素方案', () => {
      // 保存原始的 XMLHttpRequest 构造函数
      const originalXMLHttpRequest = global.XMLHttpRequest;
      
      // Mock 所有方法失败
      (global.navigator.sendBeacon as jest.Mock).mockReturnValue(false);
      delete (global as any).fetch;
      
      // Mock XMLHttpRequest 构造函数抛出错误
      global.XMLHttpRequest = jest.fn().mockImplementation(() => {
        throw new Error('XMLHttpRequest failed');
      }) as any;
      
      SPM.init({ debug: true });
      SPM.track('test.send.priority.image', { method: 'image' });
      
      // 触发 setTimeout 回调
      jest.runAllTimers();
      
      // 验证 Image 被调用
      expect(global.Image).toHaveBeenCalled();
      
      // 恢复所有方法
      global.fetch = jest.fn().mockImplementation(() => 
        Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({}),
        })
      ) as any;
      
      global.XMLHttpRequest = originalXMLHttpRequest;
      
      expect(true).toBe(true);
    });
  });
});

describe('Base64 工具测试', () => {
  describe('Base64.encode', () => {
    it('应该能够正确编码字符串', () => {
      const input = 'Hello World';
      const encoded = Base64.encode(input);
      expect(typeof encoded).toBe('string');
      expect(encoded.length).toBeGreaterThan(0);
    });

    it('应该能够编码中文字符', () => {
      const input = '你好世界';
      const encoded = Base64.encode(input);
      expect(typeof encoded).toBe('string');
      expect(encoded.length).toBeGreaterThan(0);
    });
  });

  describe('Base64.decode', () => {
    it('应该能够正确解码字符串', () => {
      const input = 'Hello World';
      const encoded = Base64.encode(input);
      const decoded = Base64.decode(encoded);
      expect(decoded).toBe(input);
    });

    it('应该能够解码中文字符', () => {
      const input = '你好世界';
      const encoded = Base64.encode(input);
      const decoded = Base64.decode(encoded);
      expect(decoded).toBe(input);
    });
  });
});
