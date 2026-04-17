import React from 'react';
import { Table } from 'antd';
import type { TableProps } from 'antd';
import { useResponsive, RESPONSIVE_CONFIGS } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  responsiveTable: css`
    .ant-table {
      font-size: 14px;
      
      @media (max-width: 576px) {
        font-size: 12px;
        
        .ant-table-thead > tr > th,
        .ant-table-tbody > tr > td {
          padding: 8px 4px;
          word-break: break-all;
        }
        
        .ant-table-thead > tr > th {
          font-size: 11px;
        }
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        font-size: 13px;
        
        .ant-table-thead > tr > th,
        .ant-table-tbody > tr > td {
          padding: 12px 8px;
        }
      }
      
      @media (min-width: 769px) {
        .ant-table-thead > tr > th,
        .ant-table-tbody > tr > td {
          padding: 16px 12px;
        }
      }
    }
    
    // 移动端优化
    @media (max-width: 768px) {
      .ant-table-wrapper {
        .ant-spin-nested-loading {
          .ant-spin-container {
            .ant-table {
              .ant-table-container {
                .ant-table-body,
                .ant-table-content {
                  overflow-x: auto;
                }
              }
            }
          }
        }
      }
    }
  `,
  
  mobileCard: css`
    @media (max-width: 576px) {
      .ant-table-tbody {
        .ant-table-row {
          display: block;
          border: 1px solid ${token.colorBorder};
          border-radius: ${token.borderRadius}px;
          margin-bottom: 12px;
          padding: 12px;
          background: ${token.colorBgContainer};
          
          .ant-table-cell {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border: none !important;
            padding: 4px 0;
            
            &:before {
              content: attr(data-label);
              font-weight: 600;
              color: ${token.colorTextSecondary};
              flex-shrink: 0;
              margin-right: 12px;
            }
          }
        }
      }
      
      .ant-table-thead {
        display: none;
      }
    }
  `,
}));

export interface ResponsiveTableProps<T = any> extends TableProps<T> {
  mobileCardMode?: boolean;
  responsiveBreakpoint?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
}

const ResponsiveTable = <T extends Record<string, any>>({
  columns = [],
  mobileCardMode = false,
  responsiveBreakpoint = 'md',
  className,
  scroll,
  size,
  ...props
}: ResponsiveTableProps<T>) => {
  const { styles, cx } = useStyles();
  const { breakpoint, isMobile, isTablet, screenWidth } = useResponsive();
  
  // 根据屏幕大小动态调整表格配置
  const getResponsiveConfig = () => {
    const config = RESPONSIVE_CONFIGS.TABLE[breakpoint];
    return {
      scroll: scroll || config.scroll,
      size: size || config.size,
    };
  };
  
  // 处理列的响应式显示
  const getResponsiveColumns = () => {
    if (!columns) return [];
    
    return columns.map((col: any) => {
      // 如果列定义了响应式配置
      if (col.responsive) {
        const shouldShow = col.responsive.includes(breakpoint);
        return shouldShow ? col : { ...col, className: 'hidden' };
      }
      
      // 移动端隐藏不重要的列
      if (isMobile && col.hideOnMobile) {
        return { ...col, className: 'hidden' };
      }
      
      // 平板端隐藏次要列
      if (isTablet && col.hideOnTablet) {
        return { ...col, className: 'hidden' };
      }
      
      // 为移动端卡片模式添加 data-label
      if (mobileCardMode && isMobile) {
        return {
          ...col,
          onCell: (record: T, index: number) => ({
            'data-label': col.title,
            ...(col.onCell ? col.onCell(record, index) : {}),
          }),
        };
      }
      
      return col;
    }).filter((col: any) => !col.className?.includes('hidden'));
  };
  
  const responsiveConfig = getResponsiveConfig();
  const responsiveColumns = getResponsiveColumns();
  
  return (
    <div 
      className={cx(
        styles.responsiveTable,
        mobileCardMode && isMobile && styles.mobileCard,
        className
      )}
    >
      <Table<T>
        {...props}
        {...responsiveConfig}
        columns={responsiveColumns}
        pagination={
          typeof props.pagination === 'object'
            ? {
                showSizeChanger: !isMobile,
                showQuickJumper: !isMobile,
                showTotal: !isMobile ? (total, range) => 
                  `第 ${range[0]}-${range[1]} 条/共 ${total} 条` : undefined,
                pageSize: isMobile ? 5 : 10,
                ...props.pagination,
              }
            : props.pagination
        }
      />
    </div>
  );
};

export default ResponsiveTable;
