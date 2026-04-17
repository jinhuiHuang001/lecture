// 生产环境配置
import { defineConfig } from '@umijs/max';

export default defineConfig({
  // 生产环境特定配置
  define: {
    // 确保开发工具在生产环境中不可用
    'process.env.ENABLE_DEV_TOOLS': false,
  },
  
  // 生产构建优化
  esbuildMinifyIIFE: true,
  
  // 排除开发工具相关的文件
  ignoreMomentLocale: true,
  
  // Webpack 配置
  chainWebpack: (config: any) => {
    // 生产环境排除开发工具组件
    if (process.env.NODE_ENV === 'production') {
      config.resolve.alias.set('@/components/DevToolsSidebar', false);
      config.resolve.alias.set('@/components/ServerStatusChecker', false);
      config.resolve.alias.set('@/components/ApiConfigSwitcher', false);
      config.resolve.alias.set('@/utils/serverDiagnostic', false);
    }
  },
});
