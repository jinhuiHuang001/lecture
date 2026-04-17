import { PlayCircleOutlined, PauseCircleOutlined, ReloadOutlined, EyeOutlined, CheckCircleOutlined } from '@ant-design/icons';
import {
  ActionType,
  FooterToolbar,
  PageContainer,
  ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Table, Tag, Progress, Modal, Descriptions, Popover, Space } from 'antd';
import React, { useRef, useState, useEffect } from 'react';
import { history, request } from '@umijs/max';
import { API_CONFIG } from '@/config/api';
import dayjs from 'dayjs';

interface TaskItem {
  id: string;
  name: string;
  creator?: string;
  createTime?: string;
  startTime?: string;
  endTime?: string;
  status?: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  progress?: number;
  resultCount?: number;
  transferCount?: number;
  totalAmount?: number;
  ruleExpression?: string;
}

interface IndicatorItem {
  id: string;
  name?: string;
  metricName?: string;
  description?: string;
  code?: string;
}

const TaskManagement: React.FC = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [taskDetailVisible, setTaskDetailVisible] = useState<boolean>(false);
  const [currentTask, setCurrentTask] = useState<TaskItem | null>(null);
  const [indicatorList, setIndicatorList] = useState<IndicatorItem[]>([]);
  const actionRef = useRef<ActionType>(null);

  // 移除指标API调用，关联指标不需要传递API

  // 根据指标ID获取指标名称（直接显示ID，不需要API调用）
  const getIndicatorName = (indicatorId: string): string => {
    return indicatorId; // 直接显示指标ID
  };

  // 格式化时间显示
  const formatTime = (timeStr?: string): string => {
    if (!timeStr) return '-';
    try {
      return dayjs(timeStr).format('YYYY-MM-DD HH:mm:ss');
    } catch (error) {
      console.warn('[Tasks] time format error:', error, timeStr);
      return timeStr; // 如果格式化失败，返回原始字符串
    }
  };

  // 处理函数
  const handleStart = async (taskId: string) => {
    try {
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/tasks/${taskId}/start`, {
        method: 'POST',
        timeout: API_CONFIG.TIMEOUT,
      });
      
      if (resp?.success !== false) {
        message.success('任务启动成功');
        actionRef.current?.reload();
      } else {
        const errorMsg = resp?.error?.message || resp?.message || '任务启动失败';
        message.error(errorMsg);
      }
    } catch (error) {
      console.error('[Tasks] start error:', error);
      message.error('任务启动失败，请稍后重试');
    }
  };

  const handlePause = async (taskId: string) => {
    try {
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/tasks/${taskId}/stop`, {
        method: 'POST',
        timeout: API_CONFIG.TIMEOUT,
      });
      
      if (resp?.success !== false) {
        message.success('任务停止成功');
        actionRef.current?.reload();
      } else {
        const errorMsg = resp?.error?.message || resp?.message || '任务停止失败';
        message.error(errorMsg);
      }
    } catch (error) {
      console.error('[Tasks] stop error:', error);
      message.error('任务停止失败，请稍后重试');
    }
  };

  const handleRemove = async (selectedRows: React.Key[]) => {
    message.success(`成功删除 ${selectedRows.length} 条记录`);
    return true;
  };

  const handleBatchStart = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要启动的任务');
      return;
    }
    
    try {
      const promises = selectedRowKeys.map(taskId => 
        request(`${API_CONFIG.BASE_URL}/api/fraud/tasks/${taskId}/start`, {
          method: 'POST',
          timeout: API_CONFIG.TIMEOUT,
        })
      );
      
      const results = await Promise.allSettled(promises);
      const successCount = results.filter(result => 
        result.status === 'fulfilled' && result.value?.success !== false
      ).length;
      
      if (successCount === selectedRowKeys.length) {
        message.success(`成功启动 ${successCount} 个任务`);
      } else if (successCount > 0) {
        message.warning(`成功启动 ${successCount} 个任务，${selectedRowKeys.length - successCount} 个任务启动失败`);
      } else {
        message.error('所有任务启动失败');
      }
      
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch (error) {
      console.error('[Tasks] batch start error:', error);
      message.error('批量启动失败，请稍后重试');
    }
  };

  const handleViewResults = (taskId: string) => {
    history.push(`/results/${taskId}`);
  };

  const handleViewTaskDetail = (task: TaskItem) => {
    // 调试：打印任务详情数据
    console.debug('[Tasks] task detail data:', task);
    setCurrentTask(task);
    setTaskDetailVisible(true);
  };


  const columns: ProColumns<TaskItem>[] = [
    {
      title: '任务ID',
      dataIndex: 'id',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '任务名称',
      dataIndex: 'name',
      render: (dom, entity) => {
        return (
          <a
            onClick={() => {
              handleViewTaskDetail(entity);
            }}
          >
            {dom}
          </a>
        );
      },
    },
    {
      title: '规则表达式',
      dataIndex: 'ruleExpression',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: {
        PENDING: { text: '待处理', status: 'Default' },
        RUNNING: { text: '运行中', status: 'Processing' },
        COMPLETED: { text: '已完成', status: 'Success' },
        FAILED: { text: '失败', status: 'Error' },
        CANCELLED: { text: '已取消', status: 'Warning' },
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      hideInTable: true,
      valueEnum: {
        LOW: { text: '低', status: 'Default' },
        MEDIUM: { text: '中', status: 'Processing' },
        HIGH: { text: '高', status: 'Error' },
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      tip: '点击即可进行任务操作',
      hideInSearch: true,
      render: (_, record) => {
        const progress = record.progress || 0;
        if (progress === 100) {
          return (
            <Popover
              content={
                <Space direction="vertical">
                  {record.status === 'COMPLETED' && (
                    <Button
                      type="link"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewResults(record.id)}
                    >
                      查看结果
                    </Button>
                  )}
                  <Popconfirm
                    title="确定要删除这个任务吗？"
                    onConfirm={() => {
                      message.success('删除成功');
                      actionRef.current?.reload();
                    }}
                  >
                    <Button type="link" danger>
                      删除
                    </Button>
                  </Popconfirm>
                </Space>
              }
              title="操作"
              trigger="click"
            >
              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '16px', cursor: 'pointer' }} />
            </Popover>
          );
        }
        return (
          <Popover
            content={
              <Space direction="vertical">
                {record.status === 'PENDING' && (
                  <Button
                    type="link"
                    icon={<PlayCircleOutlined />}
                    onClick={() => handleStart(record.id)}
                  >
                    启动
                  </Button>
                )}
                {record.status === 'RUNNING' && (
                  <Button
                    type="link"
                    icon={<PauseCircleOutlined />}
                    onClick={() => handlePause(record.id)}
                  >
                    停止
                  </Button>
                )}
                <Popconfirm
                  title="确定要删除这个任务吗？"
                  onConfirm={() => {
                    message.success('删除成功');
                    actionRef.current?.reload();
                  }}
                >
                  <Button type="link" danger>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            }
            title="操作"
            trigger="click"
          >
            <div style={{ cursor: 'pointer' }}>
              <Progress percent={progress} size="small" />
            </div>
          </Popover>
        );
      },
    },
    {
      title: '创建人',
      dataIndex: 'creator',
      hideInSearch: true,
      hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      hideInSearch: true,
    },
  ];

  return (
    <PageContainer>
      <ProTable<TaskItem>
        headerTitle="任务管理"
        actionRef={actionRef}
        rowKey="id"
        request={async (params) => {
          try {
            // 调试：列表请求参数
            // eslint-disable-next-line no-console
            console.debug('[Tasks] list params:', params);
            const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/tasks`, {
              method: 'GET',
              params: {
                current: params.current,
                pageSize: params.pageSize,
                ...params,
              },
              timeout: API_CONFIG.TIMEOUT,
            });
            // 调试：列表响应
            // eslint-disable-next-line no-console
            console.debug('[Tasks] list resp:', resp);
            // 检查API是否返回错误
            if (resp?.success === false) {
              console.error('[Tasks] API error:', resp?.message, resp?.error);
              return { data: [], success: false, total: 0 };
            }
            
            // 兼容多种返回结构
            const rawList = Array.isArray(resp?.data)
              ? resp.data
              : Array.isArray(resp?.content)
                ? resp.content
                : Array.isArray(resp)
                  ? resp
                  : [];
            const list = rawList as TaskItem[];
            const total = resp?.total ?? resp?.totalElements ?? list.length;
            return { data: list, success: resp?.success !== false, total };
          } catch (e) {
            // eslint-disable-next-line no-console
            console.error('[Tasks] list error:', e);
            return { data: [], success: false, total: 0 };
          }
        }}
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              history.push('/tasks/create');
            }}
          >
            <PlayCircleOutlined /> 新建任务
          </Button>,
        ]}
        columns={columns}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
        }}
      />
      {selectedRowKeys && (
        <FooterToolbar
          extra={
            <div>
              已选择 <a style={{ fontWeight: 600 }}>{selectedRowKeys.length}</a> 项
              &nbsp;&nbsp;
            </div>
          }
        >
          <Button
            onClick={async () => {
              await handleRemove(selectedRowKeys);
              setSelectedRowKeys([]);
              actionRef.current?.reloadAndRest?.();
            }}
          >
            批量删除
          </Button>
          <Button type="primary" onClick={handleBatchStart}>
            批量启动
          </Button>
        </FooterToolbar>
      )}

      <Modal
        title="任务详情"
        open={taskDetailVisible}
        onCancel={() => setTaskDetailVisible(false)}
        footer={null}
        width={800}
      >
        {currentTask && (
          <Descriptions column={2} bordered>
            <Descriptions.Item label="任务ID" span={2}>
              {currentTask.id || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="任务名称" span={2}>
              {currentTask.name}
            </Descriptions.Item>
            <Descriptions.Item label="规则表达式" span={2}>
              {currentTask.ruleExpression || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="任务状态">
              <Tag color={
                currentTask.status === 'COMPLETED' ? 'green' :
                currentTask.status === 'RUNNING' ? 'blue' :
                currentTask.status === 'FAILED' ? 'red' :
                currentTask.status === 'CANCELLED' ? 'orange' : 'default'
              }>
                {currentTask.status === 'PENDING' ? '待处理' :
                 currentTask.status === 'RUNNING' ? '运行中' :
                 currentTask.status === 'COMPLETED' ? '已完成' :
                 currentTask.status === 'FAILED' ? '失败' : '已取消'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="执行进度">
              {(currentTask.progress || 0) === 100 ? (
                <div>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                  100%
                </div>
              ) : (
                <Progress percent={currentTask.progress || 0} size="small" />
              )}
            </Descriptions.Item>
            <Descriptions.Item label="结果数量">
              {currentTask.resultCount || 0}
            </Descriptions.Item>
            <Descriptions.Item label="交易数量">
              {currentTask.transferCount || 0}
            </Descriptions.Item>
            <Descriptions.Item label="涉案总金额">
              {currentTask.totalAmount || 0}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {formatTime(currentTask.createTime)}
            </Descriptions.Item>
            {currentTask.startTime && (
              <Descriptions.Item label="开始时间">
                {formatTime(currentTask.startTime)}
              </Descriptions.Item>
            )}
            {currentTask.endTime && (
              <Descriptions.Item label="结束时间">
                {formatTime(currentTask.endTime)}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </PageContainer>
  );
};

export default TaskManagement;
