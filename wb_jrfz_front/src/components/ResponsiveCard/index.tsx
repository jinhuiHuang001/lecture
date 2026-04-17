import React from 'react';
import { Card } from 'antd';
import type { CardProps } from 'antd';
import { useResponsive } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  responsiveCard: css`
    &.ant-card {
      margin-bottom: 16px;
      
      @media (max-width: 576px) {
        margin-bottom: 12px;
        border-radius: ${token.borderRadius}px;
        
        .ant-card-head {
          padding: 0 12px;
          min-height: 44px;
          
          .ant-card-head-title {
            font-size: 14px;
            font-weight: 500;
          }
          
          .ant-card-extra {
            font-size: 12px;
          }
        }
        
        .ant-card-body {
          padding: 12px;
        }
        
        .ant-card-actions {
          li {
            margin: 8px 0;
            
            > span {
              font-size: 12px;
            }
          }
        }
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        .ant-card-head {
          padding: 0 16px;
          min-height: 48px;
          
          .ant-card-head-title {
            font-size: 15px;
          }
        }
        
        .ant-card-body {
          padding: 16px;
        }
      }
      
      @media (min-width: 769px) {
        .ant-card-head {
          padding: 0 20px;
          min-height: 52px;
          
          .ant-card-head-title {
            font-size: 16px;
          }
        }
        
        .ant-card-body {
          padding: 20px;
        }
      }
    }
  `,
  
  compactCard: css`
    &.ant-card {
      .ant-card-head {
        min-height: 40px;
        padding: 0 12px;
        
        .ant-card-head-title {
          font-size: 13px;
        }
      }
      
      .ant-card-body {
        padding: 12px;
      }
    }
  `,
  
  gridCard: css`
    height: 100%;
    
    .ant-card-body {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  `,
}));

export interface ResponsiveCardProps extends CardProps {
  compact?: boolean;
  gridMode?: boolean;
  mobileOptimized?: boolean;
}

const ResponsiveCard: React.FC<ResponsiveCardProps> = ({
  children,
  compact = false,
  gridMode = false,
  mobileOptimized = true,
  className,
  bodyStyle,
  headStyle,
  ...props
}) => {
  const { styles, cx } = useStyles();
  const { isMobile, isTablet } = useResponsive();
  
  // 根据设备类型调整卡片样式
  const getResponsiveBodyStyle = () => {
    const baseStyle = bodyStyle || {};
    
    if (!mobileOptimized) return baseStyle;
    
    if (isMobile) {
      return {
        padding: compact ? 8 : 12,
        ...baseStyle,
      };
    }
    
    if (isTablet) {
      return {
        padding: compact ? 12 : 16,
        ...baseStyle,
      };
    }
    
    return {
      padding: compact ? 16 : 20,
      ...baseStyle,
    };
  };
  
  const getResponsiveHeadStyle = () => {
    const baseStyle = headStyle || {};
    
    if (!mobileOptimized) return baseStyle;
    
    if (isMobile) {
      return {
        padding: '0 12px',
        minHeight: compact ? 40 : 44,
        ...baseStyle,
      };
    }
    
    if (isTablet) {
      return {
        padding: '0 16px',
        minHeight: compact ? 44 : 48,
        ...baseStyle,
      };
    }
    
    return {
      padding: '0 20px',
      minHeight: compact ? 48 : 52,
      ...baseStyle,
    };
  };
  
  return (
    <Card
      {...props}
      className={cx(
        styles.responsiveCard,
        compact && styles.compactCard,
        gridMode && styles.gridCard,
        className
      )}
      bodyStyle={getResponsiveBodyStyle()}
      headStyle={getResponsiveHeadStyle()}
      size={isMobile ? 'small' : props.size}
    >
      {children}
    </Card>
  );
};

export default ResponsiveCard;
