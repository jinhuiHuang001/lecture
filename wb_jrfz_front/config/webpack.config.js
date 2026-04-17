const path = require('path');

module.exports = (config, { webpack }) => {
  // 生产环境排除开发工具
  if (process.env.NODE_ENV === 'production') {
    // 使用DefinePlugin定义全局常量
    config.plugins.push(
      new webpack.DefinePlugin({
        'process.env.EXCLUDE_DEV_TOOLS': JSON.stringify(true),
      })
    );

    // 配置别名，将开发工具组件指向空模块
    config.resolve.alias = {
      ...config.resolve.alias,
      '@/components/DevToolsSidebar$': path.resolve(__dirname, 'empty-module.js'),
      '@/components/ServerStatusChecker$': path.resolve(__dirname, 'empty-module.js'),
      '@/components/ApiConfigSwitcher$': path.resolve(__dirname, 'empty-module.js'),
      '@/utils/serverDiagnostic$': path.resolve(__dirname, 'empty-module.js'),
    };
  }

  return config;
};
