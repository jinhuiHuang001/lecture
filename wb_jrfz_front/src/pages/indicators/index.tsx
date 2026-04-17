import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import {
  ActionType,
  ModalForm,
  PageContainer,
  ProColumns,
  ProTable,
  ProForm,
  ProFormText,
  ProFormTextArea,
  ProFormSelect,
  ProFormDigit,
  ProFormSwitch,
} from '@ant-design/pro-components';
import { Button, message, Table, Space, Tag, Popconfirm } from 'antd';
import { request } from '@umijs/max';
import { API_CONFIG } from '@/config/api';
import React, { useRef, useState } from 'react';

interface IndicatorItem {
  id: string;
  name: string; // 指标名称
  description?: string; // 指标描述
  enabled?: boolean; // 是否启用
  subjectType?: string; // 主体类型
  lookbackValue?: number; // 回溯值
  lookbackUnit?: string; // 回溯单位
  type?: string; // 指标类型
  triggerEvent?: string; // 触发事件
  triggerConditionsField?: string; // 触发条件字段
  triggerConditionsOperator?: string; // 触发条件运算符
  triggerConditionsValue?: number; // 触发条件值
  triggerWindowValue?: number; // 触发窗口值
  triggerWindowUnit?: string; // 触发窗口单位
  targetEvent?: string; // 目标事件
  targetConditionsField?: string; // 目标条件字段
  targetConditionsOperator?: string; // 目标条件运算符
  targetConditionsValue?: number; // 目标条件值
  method?: string; // 检测方法
  deduplocateBy?: string; // 去重依据字段
  createTime?: string;
  updateTime?: string;
}

const IndicatorManagement: React.FC = () => {
  const [createModalVisible, handleModalVisible] = useState<boolean>(false);
  const [updateModalVisible, handleUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<IndicatorItem>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [indicatorType, setIndicatorType] = useState<string>('');
  const actionRef = useRef<ActionType>(null);

  // 字段选项配置（根据indocator.txt文档）
  const fieldOptions = {
    // 主体类型
    subjectType: [
      { label: '账户', value: 'account' },
      { label: '设备', value: 'device' },
      { label: '登录IP', value: 'login_ip' },
      { label: '收款方', value: 'payee' },
    ],
    // 回溯单位
    lookbackUnit: [
      { label: '天', value: 'day' },
      { label: '分钟', value: 'minutes' },
      { label: '小时', value: 'hours' },
    ],
    // 指标类型
    type: [
      { label: '事件驱动型', value: 'event_driven' },
      { label: '周期型', value: 'periodic' },
    ],
    // 触发事件
    triggerEvent: [
      { label: '登录成功', value: 'login_success' },
      { label: '登录失败', value: 'login_default' },
      { label: '出账', value: 'outgoing' },
      { label: '入账', value: 'incoming' },
      { label: '风险设备识别', value: 'risk_device' },
      { label: '风险登录IP', value: 'risk_login_ip' },
      { label: '风险转账IP', value: 'risk_transfer_ip' },
    ],
    // 触发条件字段
    triggerConditionsField: [
      { label: '账户', value: 'account' },
      { label: '设备', value: 'device' },
      { label: '登录IP', value: 'login_ip' },
    ],
    // 触发窗口单位
    triggerWindowUnit: [
      { label: '天', value: 'day' },
      { label: '分钟', value: 'minutes' },
      { label: '小时', value: 'hours' },
    ],
    // 目标事件
    targetEvent: [
      { label: '入账', value: 'incoming' },
      { label: '出账', value: 'outgoing' },
      { label: '风险设备识别', value: 'risk_device' },
      { label: '风险登录IP', value: 'risk_login_ip' },
      { label: '风险转账IP', value: 'risk_transfer_ip' },
    ],
    // 目标条件字段
    targetConditionsField: [
      { label: '账户', value: 'account' },
      { label: '设备', value: 'device' },
      { label: '登录IP', value: 'login_ip' },
    ],
    // 检测方法
    method: [
      { label: '计数', value: 'count' },
      { label: '求和', value: 'sum' },
      { label: '平均值', value: 'avg' },
    ],
    // 去重依据字段
    deduplicateBy: [
      { label: '登录ID', value: 'login_id' },
      { label: '账户ID', value: 'account_id' },
      { label: '设备', value: 'device' },
      { label: '登录时间', value: 'login_time' },
      { label: '登录IP', value: 'login_ip' },
      { label: '转账ID', value: 'transfer_id' },
      { label: '付款方ID', value: 'payer_id' },
      { label: '收款方ID', value: 'payee_id' },
      { label: '转账IP', value: 'tarnsfer_ip' },
      { label: '转账时间', value: 'transfer_time' },
    ],
  };

  // 将后端返回的 indicator 统一转换为前端展示/编辑结构
  const transformApiIndicator = (apiData: any): IndicatorItem => {
    return {
      id: apiData.id || 'unknown',
      name: apiData.name || apiData.description || '未知指标',
      description: apiData.description || '',
      enabled: apiData.enabled !== false,
      subjectType: apiData.subjectType || '',
      lookbackValue: apiData.lookbackValue || 0,
      lookbackUnit: apiData.lookbackUnit || '',
      type: apiData.type || '',
      triggerEvent: apiData.triggerEvent || '',
      triggerConditionsField: apiData.triggerConditionsField || '',
      triggerConditionsOperator: apiData.triggerConditionsOperator || '',
      triggerConditionsValue: apiData.triggerConditionsValue || 0,
      triggerWindowValue: apiData.triggerWindowValue || 0,
      triggerWindowUnit: apiData.triggerWindowUnit || '',
      targetEvent: apiData.targetEvent || '',
      targetConditionsField: apiData.targetConditionsField || '',
      targetConditionsOperator: apiData.targetConditionsOperator || '',
      targetConditionsValue: apiData.targetConditionsValue || 0,
      method: apiData.method || '',
      deduplocateBy: apiData.deduplocateBy || '',
      createTime: apiData.createTime || '',
      updateTime: apiData.updateTime || '',
    };
  };

  // 转换编辑表单的初始值，确保英文值能正确显示
  const transformEditFormValues = (data: IndicatorItem): any => {
    console.log('[Indicators] transformEditFormValues input:', data);
    const result = {
      ...data,
      // 确保所有字段值都是英文，这样ProFormSelect能正确匹配options
      subjectType: data.subjectType,
      lookbackUnit: data.lookbackUnit,
      type: data.type,
      triggerEvent: data.triggerEvent,
      triggerConditionsField: data.triggerConditionsField,
      triggerConditionsOperator: data.triggerConditionsOperator,
      triggerWindowUnit: data.triggerWindowUnit,
      targetEvent: data.targetEvent,
      targetConditionsField: data.targetConditionsField,
      targetConditionsOperator: data.targetConditionsOperator,
      method: data.method,
      deduplocateBy: data.deduplocateBy,
    };
    console.log('[Indicators] transformEditFormValues output:', result);
    return result;
  };

  // 处理函数
  const handleAdd = async (fields: any) => {
    try {
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/indicators`, {
        method: 'POST',
        data: fields,
        timeout: API_CONFIG.TIMEOUT,
      });
      
      if (resp?.success !== false) {
        message.success('添加成功');
        return true;
      } else {
        const errorMsg = resp?.error?.message || resp?.message || '添加失败';
        message.error(errorMsg);
        return false;
      }
    } catch (error) {
      console.error('[Indicators] add error:', error);
      message.error('添加失败，请稍后重试');
      return false;
    }
  };

  const handleUpdate = async (fields: any) => {
    if (!currentRow?.id) return false;
    
    try {
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/indicators/${currentRow.id}`, {
        method: 'PUT',
        data: fields,
        timeout: API_CONFIG.TIMEOUT,
      });
      
      if (resp?.success !== false) {
        message.success('更新成功');
        return true;
      } else {
        const errorMsg = resp?.error?.message || resp?.message || '更新失败';
        message.error(errorMsg);
        return false;
      }
    } catch (error) {
      console.error('[Indicators] update error:', error);
      message.error('更新失败，请稍后重试');
      return false;
    }
  };

  const handleRemove = async (selectedRows: React.Key[]) => {
    try {
      const promises = selectedRows.map(id => 
        request(`${API_CONFIG.BASE_URL}/api/fraud/indicators/${id}`, {
          method: 'DELETE',
          timeout: API_CONFIG.TIMEOUT,
        })
      );
      
      const results = await Promise.allSettled(promises);
      const successCount = results.filter(result => 
        result.status === 'fulfilled' && result.value?.success !== false
      ).length;
      
      if (successCount === selectedRows.length) {
        message.success(`成功删除 ${successCount} 个指标`);
      } else if (successCount > 0) {
        message.warning(`成功删除 ${successCount} 个指标，${selectedRows.length - successCount} 个指标删除失败`);
      } else {
        message.error('所有指标删除失败');
      }
      
      return true;
    } catch (error) {
      console.error('[Indicators] delete error:', error);
      message.error('删除失败，请稍后重试');
      return false;
    }
  };

  const renderStatus = (enabled: boolean) => {
    const text = enabled ? '启用' : '禁用';
    const color = enabled ? 'success' : 'error';
    return <Tag color={color}>{text}</Tag>;
  };

  const columns: ProColumns<IndicatorItem>[] = [
    {
      title: '指标ID',
      dataIndex: 'id',
      width: 120,
      hideInSearch: true,
    },
    {
      title: '指标名称',
      dataIndex: 'name',
      tip: '指标的显示名称',
      width: 200,
      ellipsis: true,
    },
    {
      title: '描述',
      dataIndex: 'description',
      hideInSearch: true,
      width: 300,
      ellipsis: true,
    },
    {
      title: '主体类型',
      dataIndex: 'subjectType',
      hideInSearch: true,
      hideInTable: true,
      width: 100,
    },
    {
      title: '指标类型',
      dataIndex: 'type',
      hideInSearch: true,
      hideInTable: true,
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      hideInSearch: true,
      width: 80,
      render: (_, record) => renderStatus(record.enabled || false),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      hideInSearch: true,
      hideInTable: true,
      width: 150,
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 150,
      render: (_, record) => [
        <a
          key="edit"
          onClick={() => {
            console.log('[Indicators] Edit button clicked for record:', record);
            setCurrentRow(record);
            setIndicatorType(record.type || '');
            // 确保状态更新后再打开模态框
            setTimeout(() => {
              handleUpdateModalVisible(true);
            }, 0);
          }}
        >
          编辑
        </a>,
        <Popconfirm
          key="delete"
          title="确定要删除这个指标吗？"
          onConfirm={async () => {
            await handleRemove([record.id]);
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
      <ProTable<IndicatorItem>
        headerTitle="指标管理"
        actionRef={actionRef}
        rowKey="id"
        request={async (params) => {
          try {
            const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/indicators`, {
              method: 'GET',
              params: {
                current: params.current,
                pageSize: params.pageSize,
                ...params,
              },
              timeout: API_CONFIG.TIMEOUT,
            });
            
            const rawList = Array.isArray(resp?.data)
              ? resp.data
              : Array.isArray(resp?.content)
                ? resp.content
                : Array.isArray(resp)
                  ? resp
                  : [];
            const list = (rawList as any[]).map((it) => transformApiIndicator(it));
            const total = resp?.total ?? resp?.totalElements ?? list.length;
            return { data: list, success: resp?.success !== false, total };
          } catch (e) {
            console.error('[Indicators] list error:', e);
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
              handleModalVisible(true);
            }}
          >
            <PlusOutlined /> 新建指标
          </Button>,
        ]}
        columns={columns}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
        }}
        scroll={{ x: 900 }}
      />
      {selectedRowKeys.length > 0 && (
        <div style={{ 
          marginTop: 16, 
          padding: '12px 16px', 
          background: '#f5f5f5', 
          borderRadius: '6px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            已选择 <span style={{ fontWeight: 600, color: '#1890ff' }}>{selectedRowKeys.length}</span> 项
          </div>
          <Space>
            <Button
              danger
              onClick={async () => {
                await handleRemove(selectedRowKeys);
                setSelectedRowKeys([]);
                actionRef.current?.reloadAndRest?.();
              }}
            >
              批量删除
            </Button>
          </Space>
        </div>
      )}

      <ModalForm
        title="新建指标"
        width="800px"
        open={createModalVisible}
        onOpenChange={(open) => {
          handleModalVisible(open);
        }}
        onFinish={async (value) => {
          const success = await handleAdd(value);
          if (success) {
            handleModalVisible(false);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
        }}
        initialValues={{
          enabled: true,
        }}
      >
        <ProFormText
          rules={[
            {
              required: true,
              message: '指标ID为必填项',
            },
          ]}
          label="指标ID"
          width="md"
          name="id"
          placeholder="请输入指标ID"
        />
        <ProFormText
          rules={[
            {
              required: true,
              message: '指标名称为必填项',
            },
          ]}
          label="指标名称"
          width="md"
          name="name"
          placeholder="请输入指标名称"
        />
        <ProFormTextArea
          label="指标描述"
          width="md"
          name="description"
          placeholder="请输入指标描述"
        />
        <ProFormSwitch
          label="是否启用"
          name="enabled"
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
        <ProFormSelect
          label="主体类型"
          width="md"
          name="subjectType"
          options={fieldOptions.subjectType}
          placeholder="请选择主体类型"
        />
        <ProForm.Group>
          <ProFormDigit
            label="回溯值"
            width="md"
            name="lookbackValue"
            placeholder="请输入回溯值"
            min={0}
            />
            <ProFormSelect
              label="回溯单位"
              width="md"
              name="lookbackUnit"
            options={fieldOptions.triggerWindowUnit}
              placeholder="请选择回溯单位"
            />
          </ProForm.Group>
        <ProFormSelect
          label="指标类型"
          width="md"
          name="type"
          options={fieldOptions.type}
          placeholder="请选择指标类型"
          onChange={(value) => setIndicatorType(value as string)}
        />
        {indicatorType === 'event_driven' && (
          <>
            <ProForm.Group>
            <ProFormSelect
              label="触发事件"
              width="md"
              name="triggerEvent"
              options={fieldOptions.triggerEvent}
              placeholder="请选择触发事件"
            />
            <ProFormSelect
              label="触发条件字段"
              width="md"
              name="triggerConditionsField"
              options={fieldOptions.triggerConditionsField}
              placeholder="请选择触发条件字段"
            />
            <ProFormSelect
              label="触发条件运算符"
              width="sm"
              name="triggerConditionsOperator"
              options={[
                { label: '>', value: '>' },
                { label: '>=', value: '>=' },
                { label: '<', value: '<' },
                { label: '<=', value: '<=' },
                { label: '=', value: '=' },
                { label: '!=', value: '!=' },
              ]}
            />
            <ProFormDigit
              label="触发条件值"
              width="sm"
              name="triggerConditionsValue"
              placeholder="请输入触发条件值"
            />
          </ProForm.Group>
          <ProForm.Group>
            <ProFormDigit
              label="触发窗口值"
              width="md"
              name="triggerWindowValue"
              placeholder="请输入触发窗口值"
              min={0}
            />
            <ProFormSelect
              label="触发窗口单位"
              width="md"
              name="triggerWindowUnit"
            options={fieldOptions.triggerWindowUnit}
              placeholder="请选择触发窗口单位"
            />
          </ProForm.Group>
          </>
        )}
        <ProForm.Group>
          <ProFormSelect
            label="目标事件"
            width="md"
            name="targetEvent"
            options={fieldOptions.targetEvent}
            placeholder="请选择目标事件"
            />
            <ProFormSelect
              label="目标条件字段"
              width="md"
              name="targetConditionsField"
              options={fieldOptions.targetConditionsField}
              placeholder="请选择目标条件字段"
            />
            <ProFormSelect
            label="目标条件运算符"
            width="sm"
            name="targetConditionsOperator"
            options={[
              { label: '>', value: '>' },
              { label: '>=', value: '>=' },
              { label: '<', value: '<' },
              { label: '<=', value: '<=' },
              { label: '=', value: '=' },
              { label: '!=', value: '!=' },
              ]}
            />
            <ProFormDigit
            label="目标条件值"
            width="sm"
            name="targetConditionsValue"
            placeholder="请输入目标条件值"
            />
          </ProForm.Group>
        <ProFormSelect
          label="检测方法"
          width="md"
          name="method"
          options={fieldOptions.method}
          placeholder="请选择检测方法"
        />
        <ProFormSelect
          label="去重依据字段"
          width="md"
          name="deduplocateBy"
          options={[
            { label: '登录ID', value: 'login_id' },
            { label: '账户ID', value: 'account_id' },
            { label: '设备', value: 'device' },
            { label: '登录时间', value: 'login_time' },
            { label: '登录IP', value: 'login_ip' },
            { label: '转账ID', value: 'transfer_id' },
            { label: '付款方ID', value: 'payer_id' },
            { label: '收款方ID', value: 'payee_id' },
            { label: '转账IP', value: 'tarnsfer_ip' },
            { label: '转账时间', value: 'transfer_time' },
          ]}
          placeholder="请选择去重依据字段"
        />
      </ModalForm>

      <ModalForm
        title="编辑指标"
        width="800px"
        open={updateModalVisible}
        onOpenChange={(open) => {
          handleUpdateModalVisible(open);
          if (!open) {
            // 关闭模态框时清理状态
            setCurrentRow(undefined);
            setIndicatorType('');
          }
        }}
        onFinish={async (value) => {
          const success = await handleUpdate(value);
          if (success) {
            handleUpdateModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
        }}
        key={currentRow?.id || 'edit-modal'}
        initialValues={currentRow ? transformEditFormValues(currentRow) : undefined}
      >
        <ProFormText
          label="指标ID"
          width="md"
          name="id"
          placeholder="请输入指标ID"
          disabled
        />
        <ProFormText
          rules={[
            {
              required: true,
              message: '指标名称为必填项',
            },
          ]}
          label="指标名称"
          width="md"
          name="name"
          placeholder="请输入指标名称"
        />
        <ProFormTextArea
          label="指标描述"
          width="md"
          name="description"
          placeholder="请输入指标描述"
        />
        <ProFormSwitch
          label="是否启用"
          name="enabled"
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
        <ProFormSelect
          label="主体类型"
          width="md"
          name="subjectType"
          options={fieldOptions.subjectType}
          placeholder="请选择主体类型"
        />
        <ProForm.Group>
          <ProFormDigit
            label="回溯值"
            width="md"
            name="lookbackValue"
            placeholder="请输入回溯值"
            min={0}
            />
            <ProFormSelect
              label="回溯单位"
              width="md"
              name="lookbackUnit"
            options={fieldOptions.triggerWindowUnit}
              placeholder="请选择回溯单位"
            />
          </ProForm.Group>
        <ProFormSelect
          label="指标类型"
          width="md"
          name="type"
          options={fieldOptions.type}
          placeholder="请选择指标类型"
          onChange={(value) => setIndicatorType(value as string)}
        />
        {indicatorType === 'event_driven' && (
          <>
            <ProForm.Group>
            <ProFormSelect
              label="触发事件"
              width="md"
              name="triggerEvent"
              options={fieldOptions.triggerEvent}
              placeholder="请选择触发事件"
            />
            <ProFormSelect
              label="触发条件字段"
              width="md"
              name="triggerConditionsField"
              options={fieldOptions.triggerConditionsField}
              placeholder="请选择触发条件字段"
            />
            <ProFormSelect
              label="触发条件运算符"
              width="sm"
              name="triggerConditionsOperator"
              options={[
                { label: '>', value: '>' },
                { label: '>=', value: '>=' },
                { label: '<', value: '<' },
                { label: '<=', value: '<=' },
                { label: '=', value: '=' },
                { label: '!=', value: '!=' },
              ]}
            />
            <ProFormDigit
              label="触发条件值"
              width="sm"
              name="triggerConditionsValue"
              placeholder="请输入触发条件值"
            />
          </ProForm.Group>
          <ProForm.Group>
            <ProFormDigit
              label="触发窗口值"
              width="md"
              name="triggerWindowValue"
              placeholder="请输入触发窗口值"
              min={0}
            />
            <ProFormSelect
              label="触发窗口单位"
              width="md"
              name="triggerWindowUnit"
            options={fieldOptions.triggerWindowUnit}
              placeholder="请选择触发窗口单位"
            />
          </ProForm.Group>
          </>
        )}
        <ProForm.Group>
          <ProFormSelect
            label="目标事件"
            width="md"
            name="targetEvent"
            options={fieldOptions.targetEvent}
            placeholder="请选择目标事件"
            />
            <ProFormSelect
              label="目标条件字段"
              width="md"
              name="targetConditionsField"
              options={fieldOptions.targetConditionsField}
              placeholder="请选择目标条件字段"
            />
            <ProFormSelect
            label="目标条件运算符"
            width="sm"
            name="targetConditionsOperator"
            options={[
              { label: '>', value: '>' },
              { label: '>=', value: '>=' },
              { label: '<', value: '<' },
              { label: '<=', value: '<=' },
              { label: '=', value: '=' },
              { label: '!=', value: '!=' },
              ]}
            />
            <ProFormDigit
            label="目标条件值"
            width="sm"
            name="targetConditionsValue"
            placeholder="请输入目标条件值"
            />
          </ProForm.Group>
        <ProFormSelect
          label="检测方法"
          width="md"
          name="method"
          options={fieldOptions.method}
          placeholder="请选择检测方法"
        />
        <ProFormSelect
          label="去重依据字段"
          width="md"
          name="deduplocateBy"
          options={[
            { label: '登录ID', value: 'login_id' },
            { label: '账户ID', value: 'account_id' },
            { label: '设备', value: 'device' },
            { label: '登录时间', value: 'login_time' },
            { label: '登录IP', value: 'login_ip' },
            { label: '转账ID', value: 'transfer_id' },
            { label: '付款方ID', value: 'payer_id' },
            { label: '收款方ID', value: 'payee_id' },
            { label: '转账IP', value: 'tarnsfer_ip' },
            { label: '转账时间', value: 'transfer_time' },
          ]}
          placeholder="请选择去重依据字段"
        />
      </ModalForm>
    </PageContainer>
  );
};

export default IndicatorManagement;