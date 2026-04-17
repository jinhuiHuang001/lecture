import React from 'react';
import { Card, Statistic } from 'antd';
import type { StatisticProps, CardProps } from 'antd';
import { useResponsive } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  statCard: css`
    .ant-card-body {
      padding: 20px;
      
      @media (max-width: 576px) {
        padding: 16px;
        
        .ant-statistic {
          .ant-statistic-title {
            font-size: 13px;
            margin-bottom: 8px;
          }
          
          .ant-statistic-content {
            .ant-statistic-content-value {
              font-size: 20px;
              font-weight: 600;
            }
            
            .ant-statistic-content-suffix {
              font-size: 16px;
            }
          }
        }
      }
      
      @media (min-width: 577px) and (max-width: 768px) {
        padding: 18px;
        
        .ant-statistic {
          .ant-statistic-title {
            font-size: 14px;
          }
          
          .ant-statistic-content {
            .ant-statistic-content-value {
              font-size: 24px;
            }
          }
        }
      }
      
      @media (min-width: 769px) {
        .ant-statistic {
          .ant-statistic-content {
            .ant-statistic-content-value {
              font-size: 28px;
            }
          }
        }
      }
    }
  `,
  
  compactCard: css`
    .ant-card-body {
      padding: 12px;
      
      .ant-statistic {
        .ant-statistic-title {
          font-size: 12px;
          margin-bottom: 6px;
        }
        
        .ant-statistic-content {
          .ant-statistic-content-value {
            font-size: 18px;
            font-weight: 600;
          }
        }
      }
    }
  `,
  
  withTrend: css`
    .ant-card-body {
      position: relative;
      
      .trend-indicator {
        position: absolute;
        top: 16px;
        right: 16px;
        display: flex;
        align-items: center;
        font-size: 12px;
        
        @media (max-width: 576px) {
          position: static;
          margin-top: 8px;
          justify-content: flex-end;
        }
        
        .trend-icon {
          margin-right: 4px;
        }
        
        &.trend-up {
          color: ${token.colorSuccess};
        }
        
        &.trend-down {
          color: ${token.colorError};
        }
        
        &.trend-neutral {
          color: ${token.colorTextSecondary};
        }
      }
    }
  `,
}));

export interface StatCardProps extends CardProps {
  title: string;
  value: string | number;
  suffix?: string;
  prefix?: string;
  precision?: number;
  trend?: {
    value: number;
    type: 'up' | 'down' | 'neutral';
    label?: string;
  };
  compact?: boolean;
  loading?: boolean;
  statisticProps?: Partial<StatisticProps>;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  suffix,
  prefix,
  precision,
  trend,
  compact = false,
  loading = false,
  statisticProps,
  className,
  ...cardProps
}) => {
  const { styles, cx } = useStyles();
  const { isMobile } = useResponsive();

  const getTrendIcon = () => {
    if (!trend) return null;
    
    const icons = {
      up: '↗',
      down: '↘',
      neutral: '→',
    };
    
    return icons[trend.type];
  };

  const getTrendClass = () => {
    if (!trend) return '';
    return `trend-${trend.type}`;
  };

  return (
    <Card
      {...cardProps}
      loading={loading}
      className={cx(
        styles.statCard,
        compact && styles.compactCard,
        trend && styles.withTrend,
        className
      )}
      size={isMobile ? 'small' : cardProps.size}
    >
      <Statistic
        title={title}
        value={value}
        suffix={suffix}
        prefix={prefix}
        precision={precision}
        {...statisticProps}
      />
      
      {trend && (
        <div className={cx('trend-indicator', getTrendClass())}>
          <span className="trend-icon">{getTrendIcon()}</span>
          <span>
            {trend.value > 0 ? '+' : ''}{trend.value}%
            {trend.label && ` ${trend.label}`}
          </span>
        </div>
      )}
    </Card>
  );
};

export default StatCard;
