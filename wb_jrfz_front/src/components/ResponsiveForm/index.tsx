import React from 'react';
import { Form, Row, Col } from 'antd';
import type { FormProps, FormItemProps, ColProps } from 'antd';
import { useResponsive } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  responsiveForm: css`
    .ant-form-item {
      margin-bottom: 16px;
      
      @media (max-width: 576px) {
        margin-bottom: 12px;
        
        .ant-form-item-label {
          text-align: left;
          padding-bottom: 4px;
          
          > label {
            font-size: 13px;
            height: auto;
            
            &.ant-form-item-required:not(.ant-form-item-required-mark-optional) {
              &::before {
                font-size: 12px;
              }
            }
          }
        }
        
        .ant-form-item-control {
          .ant-form-item-control-input {
            .ant-form-item-control-input-content {
              .ant-input,
              .ant-select-selector,
              .ant-picker,
              .ant-input-number {
                height: 36px;
                font-size: 14px;
              }
              
              .ant-btn {
                height: 36px;
                font-size: 14px;
                padding: 0 12px;
              }
            }
          }
        }
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        .ant-form-item-label > label {
          font-size: 14px;
        }
        
        .ant-form-item-control {
          .ant-input,
          .ant-select-selector,
          .ant-picker,
          .ant-input-number {
            height: 38px;
          }
          
          .ant-btn {
            height: 38px;
            padding: 0 14px;
          }
        }
      }
    }
  `,
  
  compactForm: css`
    .ant-form-item {
      margin-bottom: 12px;
      
      .ant-form-item-label {
        padding-bottom: 2px;
        
        > label {
          font-size: 13px;
        }
      }
    }
  `,
}));

// 响应式表单项配置
export interface ResponsiveFormItemConfig {
  xs?: ColProps;
  sm?: ColProps;
  md?: ColProps;
  lg?: ColProps;
  xl?: ColProps;
  xxl?: ColProps;
}

export interface ResponsiveFormItemProps extends FormItemProps {
  responsive?: ResponsiveFormItemConfig;
  fullWidth?: boolean;
}

export interface ResponsiveFormProps extends FormProps {
  compact?: boolean;
  gutter?: number | [number, number];
}

// 响应式表单项组件
export const ResponsiveFormItem: React.FC<ResponsiveFormItemProps> = ({
  children,
  responsive,
  fullWidth = false,
  ...props
}) => {
  const { breakpoint, isMobile } = useResponsive();
  
  // 获取当前断点的列配置
  const getColProps = (): ColProps => {
    if (fullWidth) {
      return { span: 24 };
    }
    
    if (!responsive) {
      // 默认响应式配置
      return {
        xs: 24,
        sm: 24,
        md: 12,
        lg: 8,
        xl: 6,
        xxl: 6,
      };
    }
    
    // 按优先级获取配置
    const priorities = ['xxl', 'xl', 'lg', 'md', 'sm', 'xs'] as const;
    const currentIndex = priorities.indexOf(breakpoint);
    
    for (let i = currentIndex; i < priorities.length; i++) {
      const key = priorities[i];
      if (responsive[key]) {
        return responsive[key]!;
      }
    }
    
    return { span: 24 };
  };
  
  const colProps = getColProps();
  
  return (
    <Col {...colProps}>
      <Form.Item
        {...props}
        labelCol={
          isMobile
            ? { span: 24 }
            : props.labelCol
        }
        wrapperCol={
          isMobile
            ? { span: 24 }
            : props.wrapperCol
        }
      >
        {children}
      </Form.Item>
    </Col>
  );
};

// 响应式表单组件
const ResponsiveForm: React.FC<ResponsiveFormProps> = ({
  children,
  compact = false,
  gutter = [16, 0],
  className,
  layout,
  ...props
}) => {
  const { styles, cx } = useStyles();
  const { isMobile, isTablet } = useResponsive();
  
  // 根据设备调整表单布局
  const getLayout = () => {
    if (layout) return layout;
    return isMobile ? 'vertical' : 'horizontal';
  };
  
  // 根据设备调整间距
  const getGutter = () => {
    if (Array.isArray(gutter)) {
      return isMobile ? [8, 8] : gutter;
    }
    return isMobile ? 8 : gutter;
  };
  
  return (
    <Form
      {...props}
      layout={getLayout()}
      className={cx(
        styles.responsiveForm,
        compact && styles.compactForm,
        className
      )}
      labelCol={
        !isMobile && !props.labelCol
          ? { span: 6 }
          : props.labelCol
      }
      wrapperCol={
        !isMobile && !props.wrapperCol
          ? { span: 18 }
          : props.wrapperCol
      }
    >
      <Row gutter={getGutter()}>
        {children}
      </Row>
    </Form>
  );
};

export default ResponsiveForm;
