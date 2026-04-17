import React from 'react';
import { PageContainer } from '@ant-design/pro-components';
import type { PageContainerProps } from '@ant-design/pro-components';
import { useResponsive } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  mobilePageContainer: css`
    .ant-pro-page-container-children-content {
      @media (max-width: 576px) {
        margin: 8px;
        padding: 12px;
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        margin: 12px;
        padding: 16px;
      }
    }
    
    .ant-page-header {
      @media (max-width: 576px) {
        padding: 12px 16px;
        
        .ant-page-header-heading {
          .ant-page-header-heading-title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 4px;
          }
          
          .ant-page-header-heading-sub-title {
            font-size: 13px;
            color: ${token.colorTextSecondary};
          }
        }
        
        .ant-page-header-content {
          margin-top: 12px;
        }
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        padding: 16px 20px;
        
        .ant-page-header-heading-title {
          font-size: 20px;
        }
        
        .ant-page-header-heading-sub-title {
          font-size: 14px;
        }
      }
    }
  `,
  
  mobileActions: css`
    @media (max-width: 576px) {
      .ant-space {
        width: 100%;
        
        .ant-space-item {
          flex: 1;
          
          .ant-btn {
            width: 100%;
          }
        }
      }
    }
  `,
}));

export interface MobilePageContainerProps extends PageContainerProps {
  mobileOptimized?: boolean;
}

const MobilePageContainer: React.FC<MobilePageContainerProps> = ({
  children,
  mobileOptimized = true,
  className,
  header,
  extra,
  ...props
}) => {
  const { styles, cx } = useStyles();
  const { isMobile, isTablet } = useResponsive();

  // 移动端优化的header配置
  const getMobileOptimizedHeader = () => {
    if (!mobileOptimized || !header) return header;
    
    return {
      ...header,
      extra: extra ? (
        <div className={styles.mobileActions}>
          {extra}
        </div>
      ) : undefined,
    };
  };

  // 移动端优化的props
  const getMobileOptimizedProps = () => {
    if (!mobileOptimized) return props;
    
    return {
      ...props,
      // 移动端隐藏面包屑
      breadcrumbRender: isMobile ? false : props.breadcrumbRender,
      // 移动端简化页面头部
      ghost: isMobile ? true : props.ghost,
    };
  };

  return (
    <PageContainer
      {...getMobileOptimizedProps()}
      header={getMobileOptimizedHeader()}
      className={cx(
        mobileOptimized && styles.mobilePageContainer,
        className
      )}
      extra={!header ? extra : undefined}
    >
      {children}
    </PageContainer>
  );
};

export default MobilePageContainer;
