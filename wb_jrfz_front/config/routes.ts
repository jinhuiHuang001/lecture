/**
 * @name umi 的路由配置
 * @description 只支持 path,component,routes,redirect,wrappers,name,icon 的配置
 * @param path  path 只支持两种占位符配置，第一种是动态参数 :id 的形式，第二种是 * 通配符，通配符只能出现路由字符串的最后。
 * @param component 配置 location 和 path 匹配后用于渲染的 React 组件路径。可以是绝对路径，也可以是相对路径，如果是相对路径，会从 src/pages 开始找起。
 * @param routes 配置子路由，通常在需要为多个路径增加 layout 组件时使用。
 * @param redirect 配置路由跳转
 * @param wrappers 配置路由组件的包装组件，通过包装组件可以为当前的路由组件组合进更多的功能。 比如，可以用于路由级别的权限校验
 * @param name 配置路由的标题，默认读取国际化文件 menu.ts 中 menu.xxxx 的值，如配置 name 为 login，则读取 menu.ts 中 menu.login 的取值作为标题
 * @param icon 配置路由的图标，取值参考 https://ant.design/components/icon-cn， 注意去除风格后缀和大小写，如想要配置图标为 <StepBackwardOutlined /> 则取值应为 stepBackward 或 StepBackward，如想要配置图标为 <UserOutlined /> 则取值应为 user 或者 User
 * @doc https://umijs.org/docs/guides/routes
 */
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        path: '/user/login',
        layout: false,
        name: 'login',
        component: './user/login',
      },
      {
        path: '/user/register',
        layout: false,
        name: 'register',
        component: './user/register',
      },
      {
        path: '/user/forgot-password',
        layout: false,
        name: 'forgot-password',
        component: './user/forgot-password',
      },
      {
        path: '/user',
        redirect: '/user/login',
      },
      {
        component: '404',
        path: '/user/*',
      },
    ],
  },
  {
    path: '/dashboard',
    name: '仪表盘',
    icon: 'dashboard',
    component: './dashboard',
  },
  {
    path: '/indicators',
    name: '指标管理',
    icon: 'barChart',
    component: './indicators',
  },
  {
    path: '/indicators/test',
    name: '指标测试',
    component: './indicators/test',
    hideInMenu: true,
  },
  {
    path: '/tasks',
    name: '任务管理',
    icon: 'playCircle',
    component: './tasks',
  },
  {
    path: '/tasks/create',
    name: '创建任务',
    component: './tasks/create',
    hideInMenu: true,
  },
  {
    path: '/results',
    name: '分析结果',
    icon: 'fileText',
    component: './results',
    hideInMenu: true,
  },
  {
    path: '/results/:taskId',
    name: '分析结果详情',
    component: './results/detail',
    hideInMenu: true,
  },
  // 响应式示例页面已删除
  // 开发工具页面已移至侧边栏，不再需要独立路由
  {
    path: '/account/settings',
    name: '账号设置',
    icon: 'user',
    component: './account/settings',
    hideInMenu: true,
  },
  {
    path: '/',
    redirect: '/user/login',
  },
  {
    component: '404',
    path: '/*',
  },
];
