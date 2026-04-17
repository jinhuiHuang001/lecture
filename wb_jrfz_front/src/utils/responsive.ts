import { useEffect, useState } from 'react';
import { RESPONSIVE_BREAKPOINTS } from '@/components/ResponsiveLayout';

// 响应式断点类型
export type BreakpointKey = keyof typeof RESPONSIVE_BREAKPOINTS;

// 响应式配置
export const RESPONSIVE_CONFIGS = {
  // 栅格配置
  GRID: {
    xs: { span: 24, gutter: 8 },
    sm: { span: 12, gutter: 16 },
    md: { span: 8, gutter: 16 },
    lg: { span: 6, gutter: 24 },
    xl: { span: 4, gutter: 24 },
    xxl: { span: 4, gutter: 32 },
  },
  // 卡片配置
  CARD: {
    xs: { cols: 1, gutter: 8 },
    sm: { cols: 2, gutter: 16 },
    md: { cols: 3, gutter: 16 },
    lg: { cols: 4, gutter: 24 },
    xl: { cols: 6, gutter: 24 },
    xxl: { cols: 6, gutter: 32 },
  },
  // 表格配置
  TABLE: {
    xs: { scroll: { x: 800 }, size: 'small' },
    sm: { scroll: { x: 1000 }, size: 'small' },
    md: { scroll: { x: 1200 }, size: 'middle' },
    lg: { scroll: undefined, size: 'middle' },
    xl: { scroll: undefined, size: 'middle' },
    xxl: { scroll: undefined, size: 'large' },
  },
};

// 获取当前断点
export const getCurrentBreakpoint = (): BreakpointKey => {
  if (typeof window === 'undefined') return 'lg';
  
  const width = window.innerWidth;
  
  if (width < RESPONSIVE_BREAKPOINTS.xs) return 'xs';
  if (width < RESPONSIVE_BREAKPOINTS.sm) return 'xs';
  if (width < RESPONSIVE_BREAKPOINTS.md) return 'sm';
  if (width < RESPONSIVE_BREAKPOINTS.lg) return 'md';
  if (width < RESPONSIVE_BREAKPOINTS.xl) return 'lg';
  if (width < RESPONSIVE_BREAKPOINTS.xxl) return 'xl';
  return 'xxl';
};

// 检查是否匹配断点
export const isBreakpoint = (breakpoint: BreakpointKey): boolean => {
  if (typeof window === 'undefined') return false;
  
  const width = window.innerWidth;
  const targetWidth = RESPONSIVE_BREAKPOINTS[breakpoint];
  
  switch (breakpoint) {
    case 'xs':
      return width < RESPONSIVE_BREAKPOINTS.sm;
    case 'sm':
      return width >= RESPONSIVE_BREAKPOINTS.sm && width < RESPONSIVE_BREAKPOINTS.md;
    case 'md':
      return width >= RESPONSIVE_BREAKPOINTS.md && width < RESPONSIVE_BREAKPOINTS.lg;
    case 'lg':
      return width >= RESPONSIVE_BREAKPOINTS.lg && width < RESPONSIVE_BREAKPOINTS.xl;
    case 'xl':
      return width >= RESPONSIVE_BREAKPOINTS.xl && width < RESPONSIVE_BREAKPOINTS.xxl;
    case 'xxl':
      return width >= RESPONSIVE_BREAKPOINTS.xxl;
    default:
      return false;
  }
};

// 检查是否小于等于某个断点
export const isBreakpointDown = (breakpoint: BreakpointKey): boolean => {
  if (typeof window === 'undefined') return false;
  
  const width = window.innerWidth;
  const targetWidth = RESPONSIVE_BREAKPOINTS[breakpoint];
  
  return width <= targetWidth;
};

// 检查是否大于等于某个断点
export const isBreakpointUp = (breakpoint: BreakpointKey): boolean => {
  if (typeof window === 'undefined') return false;
  
  const width = window.innerWidth;
  const targetWidth = RESPONSIVE_BREAKPOINTS[breakpoint];
  
  return width >= targetWidth;
};

// 响应式 Hook
export interface UseResponsiveResult {
  // 当前断点
  breakpoint: BreakpointKey;
  
  // 断点检查
  isXs: boolean;
  isSm: boolean;
  isMd: boolean;
  isLg: boolean;
  isXl: boolean;
  isXxl: boolean;
  
  // 设备类型
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  
  // 屏幕宽度
  screenWidth: number;
  
  // 工具方法
  isBreakpoint: (bp: BreakpointKey) => boolean;
  isBreakpointDown: (bp: BreakpointKey) => boolean;
  isBreakpointUp: (bp: BreakpointKey) => boolean;
}

export const useResponsive = (): UseResponsiveResult => {
  const [screenWidth, setScreenWidth] = useState(() => 
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };
    
    // 使用 ResizeObserver 或 resize 事件
    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      
      resizeObserver.observe(document.documentElement);
      
      return () => {
        resizeObserver.disconnect();
      };
    } else {
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, []);
  
  const breakpoint = getCurrentBreakpoint();
  
  return {
    breakpoint,
    
    // 断点检查
    isXs: breakpoint === 'xs',
    isSm: breakpoint === 'sm',
    isMd: breakpoint === 'md',
    isLg: breakpoint === 'lg',
    isXl: breakpoint === 'xl',
    isXxl: breakpoint === 'xxl',
    
    // 设备类型
    isMobile: breakpoint === 'xs' || breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: ['lg', 'xl', 'xxl'].includes(breakpoint),
    
    // 屏幕宽度
    screenWidth,
    
    // 工具方法
    isBreakpoint,
    isBreakpointDown,
    isBreakpointUp,
  };
};

// 响应式值工具
export const getResponsiveValue = <T>(
  values: Partial<Record<BreakpointKey, T>>,
  currentBreakpoint?: BreakpointKey
): T | undefined => {
  const bp = currentBreakpoint || getCurrentBreakpoint();
  
  // 按优先级查找值
  const priorities: BreakpointKey[] = ['xxl', 'xl', 'lg', 'md', 'sm', 'xs'];
  const currentIndex = priorities.indexOf(bp);
  
  // 从当前断点开始向下查找
  for (let i = currentIndex; i < priorities.length; i++) {
    const key = priorities[i];
    if (values[key] !== undefined) {
      return values[key];
    }
  }
  
  // 如果没找到，从当前断点向上查找
  for (let i = currentIndex - 1; i >= 0; i--) {
    const key = priorities[i];
    if (values[key] !== undefined) {
      return values[key];
    }
  }
  
  return undefined;
};

// 导出断点常量
export { RESPONSIVE_BREAKPOINTS };