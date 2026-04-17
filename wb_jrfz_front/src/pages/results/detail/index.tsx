import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Descriptions,
  Typography,
  Modal,
  message,
  Form,
} from 'antd';
import { history, useParams, request } from '@umijs/max';
import { ArrowLeftOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { API_CONFIG } from '@/config/api';

const { Title } = Typography;
const { Text } = Typography;

interface ResultItem {
  id: string;
  taskId: string;
  accountId: string;
  createTime: string;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  ruleId: string;
  accountRole: 'VictimAccounts' | 'PRIMARY_HIT' | 'SuspiciousAccount';
  timeWindow: string;
  details: string; // JSON字符串
}

interface TaskInfo {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  startTime: string;
  endTime?: string;
  createTime: string;
  creator: string;
  dataRange: string;
  indicators: string[];
  rules: string[];
}

// 统计面板已移除

const ResultDetail: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const [taskInfo, setTaskInfo] = useState<TaskInfo | null>(null);
  const [allResults, setAllResults] = useState<ResultItem[]>([]);
  const [victimResults, setVictimResults] = useState<ResultItem[]>([]);
  const [suspiciousResults, setSuspiciousResults] = useState<ResultItem[]>([]);
  const [primaryHitResults, setPrimaryHitResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<ResultItem | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [form] = Form.useForm();

  // 根据accountRole分类结果数据
  const categorizeResults = (results: ResultItem[]) => {
    const victims: ResultItem[] = [];
    const suspicious: ResultItem[] = [];
    const primaryHits: ResultItem[] = [];

    results.forEach(result => {
      switch (result.accountRole) {
        case 'VictimAccounts':
          victims.push(result);
          break;
        case 'SuspiciousAccount':
          suspicious.push(result);
          break;
        case 'PRIMARY_HIT':
          primaryHits.push(result);
          break;
        default:
          // 未知角色，根据风险等级分类
          if (result.riskLevel === 'HIGH') {
            suspicious.push(result);
          } else {
            victims.push(result);
          }
      }
    });

    setVictimResults(victims);
    setSuspiciousResults(suspicious);
    setPrimaryHitResults(primaryHits);
  };

  // 获取结果数据
  const fetchResults = async () => {
    if (!taskId) return;
    
    try {
      setLoading(true);
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/results/${taskId}`, {
        method: 'GET',
        timeout: API_CONFIG.TIMEOUT,
      });

      if (resp?.data && Array.isArray(resp.data)) {
        const results = resp.data as ResultItem[];
        setAllResults(results);
        categorizeResults(results);
      } else {
        console.error('[Results] Invalid response format:', resp);
        message.error('获取结果数据失败');
      }
    } catch (error) {
      console.error('[Results] fetch error:', error);
      message.error('获取结果数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 组件加载时获取数据
  useEffect(() => {
    fetchResults();
  }, [taskId]);

  // 模拟任务信息
  const mockTaskInfo: TaskInfo = {
    id: taskId || '1',
    name: '电诈风险分析任务-2024年1月',
    description: '基于大额快速进出和登录后快速转账指标的电诈风险分析',
    status: 'completed',
    progress: 100,
    startTime: '2024-01-15 09:00:00',
    endTime: '2024-01-15 15:30:00',
    createTime: '2024-01-15 08:30:00',
    creator: '张三',
    dataRange: '2024-01-01 至 2024-01-31',
    indicators: ['大额快速进出指标', '登录后快速大额转账指标', '收款方总入账金额指标'],
    rules: ['电诈风险规则A', '电诈风险规则B'],
  };

  // 模拟受害人（付款账户）数据
  const mockVictimResults: ResultItem[] = [
    {
      id: '1',
      accountId: 'VIC001',
      accountName: '张三',
      accountType: 'victim',
      totalAmount: 150000,
      transactionCount: 5,
      firstTransactionTime: '2024-01-10 14:30:00',
      lastTransactionTime: '2024-01-12 16:45:00',
      analysisTime: '2024-01-15 15:30:00',
    },
    {
      id: '2',
      accountId: 'VIC002',
      accountName: '王五',
      accountType: 'victim',
      totalAmount: 80000,
      transactionCount: 3,
      firstTransactionTime: '2024-01-05 10:45:00',
      lastTransactionTime: '2024-01-09 14:20:00',
      analysisTime: '2024-01-15 15:30:00',
    },
  ];

  // 模拟可疑账户（收款账户）数据
  const mockSuspiciousResults: ResultItem[] = [
    {
      id: '3',
      accountId: 'SUS001',
      accountName: '李四',
      accountType: 'suspicious',
      totalAmount: 280000,
      transactionCount: 8,
      firstTransactionTime: '2024-01-08 09:15:00',
      lastTransactionTime: '2024-01-14 11:20:00',
      analysisTime: '2024-01-15 15:30:00',
    },
    {
      id: '4',
      accountId: 'SUS002',
      accountName: '赵六',
      accountType: 'suspicious',
      totalAmount: 120000,
      transactionCount: 4,
      firstTransactionTime: '2024-01-11 13:00:00',
      lastTransactionTime: '2024-01-13 17:10:00',
      analysisTime: '2024-01-15 15:30:00',
    },
  ];

  // 统计面板已移除

  useEffect(() => {
    // 模拟数据加载
    setTimeout(() => {
      setTaskInfo(mockTaskInfo);
      setVictimResults(mockVictimResults);
      setSuspiciousResults(mockSuspiciousResults);
      setLoading(false);
    }, 800);
  }, [taskId]);

  // 统计面板已移除

  // 风险等级已移除

  const getAccountTypeColor = (type: string) => {
    return type === 'victim' ? 'blue' : 'red';
  };

  // 状态已移除

  const columns: ColumnsType<ResultItem> = [
    {
      title: '账户ID',
      dataIndex: 'accountId',
      key: 'accountId',
      width: 160,
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 100,
      render: (level: string) => {
        const color = level === 'HIGH' ? 'red' : level === 'MEDIUM' ? 'orange' : 'green';
        return <Tag color={color}>{level}</Tag>;
      },
    },
    {
      title: '风险分数',
      dataIndex: 'riskScore',
      key: 'riskScore',
      width: 100,
    },
    {
      title: '规则ID',
      dataIndex: 'ruleId',
      key: 'ruleId',
      width: 120,
    },
    {
      title: '时间窗口',
      dataIndex: 'timeWindow',
      key: 'timeWindow',
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          onClick={() => {
            setSelectedResult(record);
            setDetailModalVisible(true);
          }}
        >
          查看详情
        </Button>
      ),
    },
  ];

  const handleExport = () => {
    message.success('导出功能开发中...');
  };

  const handleBack = () => {
    history.push('/tasks');
  };

  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value);
    setCustomDateRange(null);
    refreshMetrics();
  };

  const handleCustomDateChange = (dates: any) => {
    if (dates && dates.length === 2) {
      setCustomDateRange([
        dates[0].format('YYYY-MM-DD'),
        dates[1].format('YYYY-MM-DD')
      ]);
      setTimeRange('custom');
      refreshMetrics();
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>加载中...</div>
      </div>
    );
  }

  if (!taskInfo) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>任务信息不存在</div>
        <Button onClick={handleBack} style={{ marginTop: 16 }}>
          返回任务列表
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: 24 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={handleBack}
            style={{ marginBottom: 16 }}
          >
            返回任务列表
          </Button>
          <Title level={2}>分析结果详情</Title>
        </div>

        {/* 任务信息 */}
        <Card title="任务信息" style={{ marginBottom: 24 }}>
          <Descriptions bordered column={2}>
            <Descriptions.Item label="任务名称">{taskInfo.name}</Descriptions.Item>
            <Descriptions.Item label="任务状态">
              <Tag color={taskInfo.status === 'completed' ? 'green' : 'orange'}>
                {taskInfo.status === 'completed' ? '已完成' : '进行中'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{taskInfo.createTime}</Descriptions.Item>
            <Descriptions.Item label="创建人">{taskInfo.creator}</Descriptions.Item>
            <Descriptions.Item label="数据范围">{taskInfo.dataRange}</Descriptions.Item>
            <Descriptions.Item label="执行时间">
              {taskInfo.startTime} - {taskInfo.endTime || '进行中'}
            </Descriptions.Item>
            <Descriptions.Item label="使用指标" span={2}>
              {taskInfo.indicators.map((indicator, index) => (
                <Tag key={index} color="blue" style={{ margin: '2px' }}>{indicator}</Tag>
              ))}
            </Descriptions.Item>
            <Descriptions.Item label="使用规则" span={2}>
              {taskInfo.rules.map((rule, index) => (
                <Tag key={index} color="green" style={{ margin: '2px' }}>{rule}</Tag>
              ))}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* 常用指标统计面板已移除 */}

        {/* 受害账户信息 */}
        <Card
          title={`受害账户信息 (${victimResults.length} 条)`}
          style={{ marginBottom: 24 }}
          extra={
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出数据
            </Button>
          }
        >
          <Table
            columns={columns}
            dataSource={victimResults}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>

        {/* 可疑账户信息 */}
        <Card
          title={`可疑账户信息 (${suspiciousResults.length} 条)`}
          style={{ marginBottom: 24 }}
          extra={
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出数据
            </Button>
          }
        >
          <Table
            columns={columns}
            dataSource={suspiciousResults}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>

        {/* 主要命中账户信息 */}
        <Card
          title={`主要命中账户信息 (${primaryHitResults.length} 条)`}
          style={{ marginBottom: 24 }}
          extra={
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出数据
            </Button>
          }
        >
          <Table
            columns={columns}
            dataSource={primaryHitResults}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>
      </Card>

      {/* 详情弹窗 */}
      <Modal
        title="账户详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        {selectedResult && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="账户ID">{selectedResult.accountId}</Descriptions.Item>
            <Descriptions.Item label="任务ID">{selectedResult.taskId}</Descriptions.Item>
            <Descriptions.Item label="账户角色">
              <Tag color={
                selectedResult.accountRole === 'VictimAccounts' ? 'blue' :
                selectedResult.accountRole === 'SuspiciousAccount' ? 'red' : 'orange'
              }>
                {selectedResult.accountRole === 'VictimAccounts' ? '受害账户' :
                 selectedResult.accountRole === 'SuspiciousAccount' ? '可疑账户' : '主要命中账户'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="风险等级">
              <Tag color={
                selectedResult.riskLevel === 'HIGH' ? 'red' :
                selectedResult.riskLevel === 'MEDIUM' ? 'orange' : 'green'
              }>
                {selectedResult.riskLevel}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="风险分数">{selectedResult.riskScore}</Descriptions.Item>
            <Descriptions.Item label="规则ID">{selectedResult.ruleId}</Descriptions.Item>
            <Descriptions.Item label="时间窗口">{selectedResult.timeWindow}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{new Date(selectedResult.createTime).toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="详细信息">
              <pre style={{ 
                background: '#f5f5f5', 
                padding: '8px', 
                borderRadius: '4px',
                maxHeight: '200px',
                overflow: 'auto',
                fontSize: '12px'
              }}>
                {JSON.stringify(JSON.parse(selectedResult.details), null, 2)}
              </pre>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default ResultDetail;
