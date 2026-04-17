import { DownloadOutlined, EyeOutlined, FileExcelOutlined } from '@ant-design/icons';
import {
  ActionType,
  FooterToolbar,
  PageContainer,
  ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Table, Tag, Modal, Descriptions } from 'antd';
import React, { useRef, useState } from 'react';

interface ResultItem {
  id: string;
  accountId: string;
  accountName: string;
  accountType: 'suspicious' | 'victim';
  totalAmount: number;
  transactionCount: number;
  firstTransactionTime: string;
  lastTransactionTime: string;
  analysisTime: string;
}

const AnalysisResults: React.FC = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [detailModalVisible, setDetailModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<ResultItem>();
  const actionRef = useRef<ActionType>(null);

  // 处理函数
  const handleExport = async (type: 'suspicious' | 'victim' | 'all') => {
    message.success(`开始导出${type === 'suspicious' ? '可疑' : type === 'victim' ? '受害' : '全部'}账户数据`);
  };

  const handleConfirm = async (accountId: string) => {
    message.success('确认成功');
    actionRef.current?.reload();
  };

  const handleRemove = async (selectedRows: React.Key[]) => {
    message.success(`成功删除 ${selectedRows.length} 条记录`);
    return true;
  };

  // 模拟数据
  const mockData: ResultItem[] = [
    {
      id: '1',
      accountId: '6222021234567890123',
      accountName: '张三',
      accountType: 'suspicious',
      totalAmount: 1500000,
      transactionCount: 25,
      firstTransactionTime: '2024-01-15 10:30:00',
      lastTransactionTime: '2024-01-15 15:45:00',
      analysisTime: '2024-01-15 16:00:00',
    },
    {
      id: '2',
      accountId: '6222021234567890124',
      accountName: '李四',
      accountType: 'victim',
      totalAmount: 500000,
      transactionCount: 8,
      firstTransactionTime: '2024-01-10 09:15:00',
      lastTransactionTime: '2024-01-10 14:30:00',
      analysisTime: '2024-01-10 15:00:00',
    },
  ];

  const columns: ProColumns<ResultItem>[] = [
    {
      title: '账户ID',
      dataIndex: 'accountId',
      tip: '银行账户号码',
      render: (dom, entity) => {
        return (
          <a
            onClick={() => {
              setCurrentRow(entity);
              setDetailModalVisible(true);
            }}
          >
            {dom}
          </a>
        );
      },
    },
    {
      title: '账户名称',
      dataIndex: 'accountName',
      hideInSearch: true,
    },
    {
      title: '账户类型',
      dataIndex: 'accountType',
      valueEnum: {
        suspicious: { text: '可疑账户', status: 'Error' },
        victim: { text: '受害账户', status: 'Warning' },
      },
      render: (_, record) => (
        <Tag color={record.accountType === 'suspicious' ? 'red' : 'orange'}>
          {record.accountType === 'suspicious' ? '可疑账户' : '受害账户'}
        </Tag>
      ),
    },
    {
      title: '交易金额',
      dataIndex: 'totalAmount',
      hideInSearch: true,
      render: (_, record) => `¥${record.totalAmount.toLocaleString()}`,
    },
    {
      title: '交易笔数',
      dataIndex: 'transactionCount',
      hideInSearch: true,
    },
    {
      title: '分析时间',
      dataIndex: 'analysisTime',
      valueType: 'dateTime',
      hideInSearch: true,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record) => [
        <a
          key="view"
          onClick={() => {
            setCurrentRow(record);
            setDetailModalVisible(true);
          }}
        >
          <EyeOutlined /> 查看详情
        </a>,
        <Popconfirm
          key="delete"
          title="确定要删除这条记录吗？"
          onConfirm={() => {
            message.success('删除成功');
            actionRef.current?.reload();
          }}
        >
          <a>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      <ProTable<ResultItem>
        headerTitle="分析结果"
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 120,
        }}
        toolBarRender={() => [
          <Button
            key="exportSuspicious"
            icon={<FileExcelOutlined />}
            onClick={() => handleExport('suspicious')}
          >
            导出可疑账户
          </Button>,
          <Button
            key="exportVictim"
            icon={<FileExcelOutlined />}
            onClick={() => handleExport('victim')}
          >
            导出受害账户
          </Button>,
          <Button
            key="exportAll"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => handleExport('all')}
          >
            导出全部
          </Button>,
        ]}
        dataSource={mockData}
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
        </FooterToolbar>
      )}

      {/* 详情弹窗 */}
      <Modal
        title="账户详情"
        width={800}
        visible={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {currentRow && (
          <Descriptions column={2} bordered>
            <Descriptions.Item label="账户ID">{currentRow.accountId}</Descriptions.Item>
            <Descriptions.Item label="账户名称">{currentRow.accountName}</Descriptions.Item>
            <Descriptions.Item label="账户类型">
              <Tag color={currentRow.accountType === 'suspicious' ? 'red' : 'orange'}>
                {currentRow.accountType === 'suspicious' ? '可疑账户' : '受害账户'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="交易金额">¥{currentRow.totalAmount.toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="交易笔数">{currentRow.transactionCount}</Descriptions.Item>
            <Descriptions.Item label="首次交易时间">{currentRow.firstTransactionTime}</Descriptions.Item>
            <Descriptions.Item label="最后交易时间">{currentRow.lastTransactionTime}</Descriptions.Item>
            <Descriptions.Item label="分析时间">{currentRow.analysisTime}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </PageContainer>
  );
};

export default AnalysisResults;
