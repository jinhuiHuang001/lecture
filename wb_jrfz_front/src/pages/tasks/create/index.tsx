import React, { useState, useEffect } from 'react';
import {
  Card,
  Steps,
  Form,
  Input,
  Button,
  message,
  Space,
  Descriptions,
  Divider,
  Select,
  Tag,
  List,
  Typography,
} from 'antd';
import { history, request } from '@umijs/max';
import { API_CONFIG } from '@/config/api';
import { ArrowLeftOutlined, CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { ProFormInstance } from '@ant-design/pro-components';
import { ProForm, ProFormText, ProFormTextArea, ProFormSelect } from '@ant-design/pro-components';

const { Option } = Select;
const { Text, Paragraph } = Typography;

const { Step } = Steps;

// 指标接口定义
interface IndicatorItem {
  id: string;
  name: string;
  description?: string;
  type?: string;
  enabled?: boolean;
}

const TaskCreate: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [ruleExpression, setRuleExpression] = useState<string>('');
  const [form] = Form.useForm();
  const formRef = React.useRef<ProFormInstance>();
  
  // 存储所有步骤的表单数据
  const [formData, setFormData] = useState<Record<string, any>>({});
  
  // 指标相关状态
  const [indicatorList, setIndicatorList] = useState<IndicatorItem[]>([]);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const steps = [
    {
      title: '基本信息',
      description: '填写任务基本信息',
    },
    {
      title: '关联指标',
      description: '选择关联的指标',
    },
    {
      title: '规则配置',
      description: '配置规则表达式',
    },
    {
      title: '确认提交',
      description: '确认任务配置并提交',
    },
  ];

  // 获取指标列表
  const fetchIndicatorList = async () => {
    setLoading(true);
    try {
      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/indicators`, {
        method: 'GET',
        timeout: API_CONFIG.TIMEOUT,
      });
      
      const rawList = Array.isArray(resp?.data)
        ? resp.data
        : Array.isArray(resp?.content)
          ? resp.content
          : Array.isArray(resp)
            ? resp
            : [];
      
      const list = rawList.map((item: any) => ({
        id: item.id || 'unknown',
        name: item.name || item.description || '未知指标',
        description: item.description || '',
        type: item.type || '',
        enabled: item.enabled !== false,
      }));
      
      setIndicatorList(list);
    } catch (error) {
      console.error('[TaskCreate] fetch indicators error:', error);
      message.error('获取指标列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 组件挂载时获取指标列表
  useEffect(() => {
    fetchIndicatorList();
  }, []);

  const handleNext = async () => {
    try {
      if (currentStep === 0) {
        // 验证基本信息
        await form.validateFields();
        const values = form.getFieldsValue();
        setFormData({ ...formData, ...values });
        setCurrentStep(currentStep + 1);
      } else if (currentStep === 1) {
        // 验证指标选择
        if (selectedIndicators.length === 0) {
          message.error('请至少选择一个关联指标');
          return;
        }
        setFormData({ ...formData, selectedIndicators });
        setCurrentStep(currentStep + 1);
      } else if (currentStep === 2) {
        // 验证规则表达式
        if (!ruleExpression.trim()) {
          message.error('请输入规则表达式');
          return;
        }
        setFormData({ ...formData, ruleExpression });
        setCurrentStep(currentStep + 1);
      }
    } catch (error) {
      console.error('验证失败:', error);
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      // 构造提交载荷，匹配测试页面的API结构
      const payload: any = {
        id: formData.taskId || undefined,
        name: formData.name,
        creator: 'current_user', // 这里应该从用户状态获取
        createTime: new Date().toISOString(),
        status: 'PENDING',
        priority: 'MEDIUM',
        progress: 0.0,
        resultCount: 0,
        transferCount: 0,
        totalAmount: 0.0,
        ruleExpression: ruleExpression || '',
        // 添加关联指标
        associatedIndicators: selectedIndicators,
      };

      // 调试：打印提交载荷
      console.debug('[Tasks] create payload:', payload);

      const resp: any = await request(`${API_CONFIG.BASE_URL}/api/fraud/tasks`, {
        method: 'POST',
        data: payload,
        timeout: API_CONFIG.TIMEOUT,
      });

      // 调试：响应
      console.debug('[Tasks] create resp:', resp);

      if (resp?.success !== false) {
        message.success('任务创建成功！', 2);
        history.push('/tasks');
        return;
      }
      // 显示更详细的错误信息
      const errorMsg = resp?.error?.message || resp?.message || '任务创建失败';
      message.error(errorMsg);
    } catch (error) {
      console.error('[Tasks] create error:', error);
      message.error('提交失败，请检查表单信息');
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <ProForm
            formRef={formRef}
            form={form}
            layout="vertical"
            submitter={false}
          >
            <ProFormText
              name="taskId"
              label="任务ID"
              placeholder="请输入任务ID（可选，留空则由系统自动生成）"
              tooltip="任务ID用于唯一标识任务，留空则由系统自动生成"
            />
            <ProFormText
              name="name"
              label="任务名称"
              placeholder="请输入任务名称"
              rules={[{ required: true, message: '请输入任务名称' }]}
            />
            <ProFormTextArea
              name="description"
              label="任务描述"
              placeholder="请输入任务描述"
            />
          </ProForm>
        );

      case 1:
        // 关联指标选择
        return (
          <div>
            <div style={{ marginBottom: 16 }}>
              <h3>选择关联指标</h3>
              <p style={{ color: '#666', marginBottom: 16 }}>
                选择与此任务相关的指标，这些指标将在规则表达式中可用。
              </p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                选择指标 <span style={{ color: 'red' }}>*</span>
              </label>
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                placeholder="请选择关联的指标"
                value={selectedIndicators}
                onChange={setSelectedIndicators}
                loading={loading}
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {indicatorList.map((indicator) => (
                  <Option key={indicator.id} value={indicator.id}>
                    {indicator.name} ({indicator.id})
                  </Option>
                ))}
              </Select>
              <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                可以搜索指标名称或ID，支持多选
              </div>
            </div>

            {selectedIndicators.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                  已选择的指标
                </label>
                <div style={{ 
                  padding: 12, 
                  background: '#f6ffed', 
                  borderRadius: 4,
                  border: '1px solid #b7eb8f'
                }}>
                  <Space wrap>
                    {selectedIndicators.map((indicatorId) => {
                      const indicator = indicatorList.find(item => item.id === indicatorId);
                      return (
                        <Tag key={indicatorId} color="green">
                          {indicator?.name || indicatorId}
                        </Tag>
                      );
                    })}
                  </Space>
                </div>
              </div>
            )}

            {indicatorList.length === 0 && !loading && (
              <div style={{ 
                padding: 16, 
                background: '#fff7e6', 
                borderRadius: 4,
                border: '1px solid #ffd591',
                textAlign: 'center'
              }}>
                <InfoCircleOutlined style={{ color: '#fa8c16', marginRight: 8 }} />
                <Text type="warning">暂无可用指标，请先创建指标</Text>
              </div>
            )}
          </div>
        );

      case 2:
        // 规则配置
        return (
          <div>
            <div style={{ marginBottom: 16 }}>
              <h3>规则表达式配置</h3>
              <p style={{ color: '#666', marginBottom: 16 }}>
                编写规则表达式，用于定义任务的执行逻辑。可以使用已选择的指标。
              </p>
            </div>

            {/* 显示已选择的指标 */}
            {selectedIndicators.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                  可用指标
                </label>
                <div style={{ 
                  padding: 12, 
                  background: '#f0f8ff', 
                  borderRadius: 4,
                  border: '1px solid #d1e7ff'
                }}>
                  <Paragraph style={{ margin: 0, fontSize: 12, color: '#666' }}>
                    点击指标标签可直接添加到规则表达式中：
                  </Paragraph>
                  <Space wrap style={{ marginTop: 8 }}>
                    {selectedIndicators.map((indicatorId) => {
                      const indicator = indicatorList.find(item => item.id === indicatorId);
                      return (
                        <Tag 
                          key={indicatorId} 
                          color="blue"
                          style={{ 
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            userSelect: 'none'
                          }}
                          onClick={() => {
                            // 在规则表达式末尾添加指标ID
                            const currentExpression = ruleExpression.trim();
                            const newExpression = currentExpression 
                              ? `${currentExpression} ${indicatorId}`
                              : indicatorId;
                            setRuleExpression(newExpression);
                            
                            // 提供视觉反馈
                            message.success(`已添加指标: ${indicator?.name || indicatorId}`, 1);
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(24, 144, 255, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          {indicator?.name || indicatorId}
                        </Tag>
                      );
                    })}
                  </Space>
                </div>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                规则表达式
              </label>
              <Input.TextArea
                value={ruleExpression}
                onChange={(e) => setRuleExpression(e.target.value)}
                placeholder="例如: amount > 10000 AND frequency > 5"
                rows={4}
                style={{ fontFamily: 'monospace' }}
              />
              
              {/* 常用运算符快捷按钮 */}
              <div style={{ marginTop: 8, marginBottom: 8 }}>
                <Text style={{ fontSize: 12, color: '#666', marginRight: 8 }}>快捷添加：</Text>
                <Space wrap>
                  {['AND', 'OR', 'NOT', '>', '>=', '<', '<=', '=', '!=', '(', ')'].map((op) => (
                    <Button
                      key={op}
                      size="small"
                      type="text"
                      style={{ 
                        fontFamily: 'monospace',
                        fontSize: '12px',
                        padding: '2px 6px',
                        height: 'auto',
                        minWidth: 'auto'
                      }}
                      onClick={() => {
                        const currentExpression = ruleExpression.trim();
                        const newExpression = currentExpression 
                          ? `${currentExpression} ${op}`
                          : op;
                        setRuleExpression(newExpression);
                      }}
                    >
                      {op}
                    </Button>
                  ))}
                </Space>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, color: '#666' }}>
                  支持的运算符: AND, OR, NOT, {'>'}, {'>='}, {'<'}, {'<='}, =, !=
                </div>
                {ruleExpression && (
                  <Button
                    size="small"
                    type="text"
                    danger
                    onClick={() => {
                      setRuleExpression('');
                      message.info('已清空规则表达式');
                    }}
                  >
                    清空
                  </Button>
                )}
              </div>
            </div>

            {ruleExpression && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                  规则预览
                </label>
                <div style={{ 
                  padding: 12, 
                  background: '#f0f8ff', 
                  borderRadius: 4,
                  border: '1px solid #d1e7ff'
                }}>
                  {ruleExpression}
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        // 确认提交
        return (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h3>确认任务信息</h3>
              <p style={{ color: '#666', marginBottom: 16 }}>
                请确认以下任务信息无误后提交。
              </p>
            </div>

            <Descriptions column={1} bordered>
              <Descriptions.Item label="任务ID">
                {formData.taskId || '系统自动生成'}
              </Descriptions.Item>
              <Descriptions.Item label="任务名称">
                {formData.name}
              </Descriptions.Item>
              <Descriptions.Item label="任务描述">
                {formData.description || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="关联指标">
                <div style={{ 
                  padding: 8, 
                  background: '#f6ffed', 
                  borderRadius: 4,
                  border: '1px solid #b7eb8f'
                }}>
                  <Space wrap>
                    {selectedIndicators.map((indicatorId) => {
                      const indicator = indicatorList.find(item => item.id === indicatorId);
                      return (
                        <Tag key={indicatorId} color="green">
                          {indicator?.name || indicatorId}
                        </Tag>
                      );
                    })}
                  </Space>
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="规则表达式">
                <div style={{ 
                  fontFamily: 'monospace', 
                  background: '#f5f5f5', 
                  padding: 8, 
                  borderRadius: 4 
                }}>
                  {ruleExpression}
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <span style={{ color: '#1890ff' }}>待处理</span>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ 
              marginTop: 24, 
              padding: 16, 
              background: '#f6ffed', 
              border: '1px solid #b7eb8f', 
              borderRadius: 6 
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                <span style={{ color: '#52c41a', fontWeight: 500 }}>
                  任务创建后将自动设置为待处理状态，可以通过任务管理页面进行启动操作。
                </span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: 24 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => history.push('/tasks')}
            style={{ marginBottom: 16 }}
          >
            返回任务列表
          </Button>
          <h2>创建分析任务</h2>
        </div>

        <div style={{ display: 'flex', gap: 32 }}>
          {/* 左侧步骤条 */}
          <div style={{ width: 300, flexShrink: 0 }}>
            <Steps 
              current={currentStep} 
              direction="vertical"
              style={{ height: '100%' }}
            >
              {steps.map((step, index) => (
                <Step 
                  key={index} 
                  title={step.title} 
                  description={step.description}
                  style={{ marginBottom: 24 }}
                />
              ))}
            </Steps>
          </div>

          {/* 右侧表单内容 */}
          <div style={{ flex: 1, minHeight: 500 }}>
            <div style={{ marginBottom: 24 }}>
              {renderStepContent()}
            </div>

            <Divider />

            <div style={{ textAlign: 'center' }}>
              <Space>
                {currentStep > 0 && (
                  <Button onClick={handlePrev}>
                    上一步
                  </Button>
                )}
                {currentStep < steps.length - 1 && (
                  <Button type="primary" onClick={handleNext}>
                    下一步
                  </Button>
                )}
                {currentStep === steps.length - 1 && (
                  <Button type="primary" onClick={handleSubmit}>
                    提交任务
                  </Button>
                )}
              </Space>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TaskCreate;