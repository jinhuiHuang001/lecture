import React from 'react';
import { Row, Col } from 'antd';
import type { RowProps, ColProps } from 'antd';
import { createStyles } from 'antd-style';

// 响应式断点配置
export const RESPONSIVE_BREAKPOINTS = {
  xs: 480,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
};

// 响应式配置类型
export interface ResponsiveConfig {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  xxl?: number;
}

// 响应式栅格间距配置
export const RESPONSIVE_GUTTERS: ResponsiveConfig = {
  xs: 8,
  sm: 16,
  md: 16,
  lg: 24,
  xl: 24,
  xxl: 32,
};

const useStyles = createStyles(({ token, css }) => ({
  responsiveContainer: css`
    width: 100%;
    margin: 0 auto;
    padding: 0 16px;
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.sm}px) {
      max-width: 540px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.md}px) {
      max-width: 720px;
      padding: 0 20px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.lg}px) {
      max-width: 960px;
      padding: 0 24px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.xl}px) {
      max-width: 1140px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.xxl}px) {
      max-width: 1520px;
      padding: 0 32px;
    }
  `,
  
  responsiveRow: css`
    margin-left: calc(var(--gutter, 16px) / -2);
    margin-right: calc(var(--gutter, 16px) / -2);
    
    @media (max-width: ${RESPONSIVE_BREAKPOINTS.xs}px) {
      --gutter: 8px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.sm}px) {
      --gutter: 16px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.lg}px) {
      --gutter: 24px;
    }
    
    @media (min-width: ${RESPONSIVE_BREAKPOINTS.xxl}px) {
      --gutter: 32px;
    }
  `,
  
  responsiveCol: css`
    padding-left: calc(var(--gutter, 16px) / 2);
    padding-right: calc(var(--gutter, 16px) / 2);
  `,
}));

// 响应式容器组件
export interface ResponsiveContainerProps {
  children: React.ReactNode;
  fluid?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  fluid = false,
  className,
  style,
}) => {
  const { styles, cx } = useStyles();
  
  return (
    <div
      className={cx(
        !fluid && styles.responsiveContainer,
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
};

// 响应式行组件
export interface ResponsiveRowProps extends Omit<RowProps, 'gutter'> {
  gutter?: ResponsiveConfig | number;
  autoGutter?: boolean;
}

export const ResponsiveRow: React.FC<ResponsiveRowProps> = ({
  children,
  gutter,
  autoGutter = true,
  className,
  ...props
}) => {
  const { styles, cx } = useStyles();
  
  // 如果启用自动间距且没有手动设置间距，使用响应式间距
  const finalGutter = gutter || (autoGutter ? RESPONSIVE_GUTTERS : undefined);
  
  return (
    <Row
      {...props}
      gutter={finalGutter}
      className={cx(autoGutter && styles.responsiveRow, className)}
    >
      {children}
    </Row>
  );
};

// 响应式列组件
export interface ResponsiveColProps extends ColProps {
  responsive?: ResponsiveConfig;
}

export const ResponsiveCol: React.FC<ResponsiveColProps> = ({
  children,
  responsive,
  className,
  ...props
}) => {
  const { styles, cx } = useStyles();
  
  // 合并响应式配置到 ColProps
  const colProps = {
    ...props,
    ...responsive,
  };
  
  return (
    <Col
      {...colProps}
      className={cx(styles.responsiveCol, className)}
    >
      {children}
    </Col>
  );
};

// 默认导出
export default {
  Container: ResponsiveContainer,
  Row: ResponsiveRow,
  Col: ResponsiveCol,
};