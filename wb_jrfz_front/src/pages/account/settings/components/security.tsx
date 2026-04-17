import { 
  List, 
  Button, 
  Input, 
  Space, 
  Modal, 
  message, 
  Form 
} from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { getCurrentUser } from '@/services/auth/api';

type Unpacked<T> = T extends (infer U)[] ? U : T;

const passwordStrengthLabel = {
  strong: <span style={{ color: '#52c41a' }}>强</span>,
  medium: <span style={{ color: '#faad14' }}>中</span>,
  weak: <span style={{ color: '#ff4d4f' }}>弱</span>,
} as const;

const SecurityView: React.FC = () => {
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [emailForm] = Form.useForm();
  const [phoneForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [workEmail, setWorkEmail] = useState<string>('');
  const [securePhone, setSecurePhone] = useState<string>('');
  const [pwdStrength, setPwdStrength] = useState<'weak' | 'medium' | 'strong'>('weak');

  // 初始化获取用户邮箱与手机
  useEffect(() => {
    (async () => {
      try {
        const user = await getCurrentUser();
        const email = user?.email || '';
        const phone = (user as any)?.phoneNumber || '';
        setWorkEmail(email);
        setSecurePhone(phone);
      } catch (e) {
        setWorkEmail('');
        setSecurePhone('');
      }
    })();
  }, []);

  // 密码强度计算（简单前端判断）
  const computeStrength = (value: string): 'weak' | 'medium' | 'strong' => {
    if (!value) return 'weak';
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value)) score += 1;
    if (/[a-z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    if (score >= 4) return 'strong';
    if (score >= 2) return 'medium';
    return 'weak';
  };

  // 发送邮箱验证码
  const handleSendEmailCode = async () => {
    try {
      const email = await emailForm.validateFields(['email']);
      message.success('验证码已发送到您的邮箱');
    } catch (error) {
      message.error('请先输入正确的邮箱地址');
    }
  };

  // 发送手机验证码
  const handleSendPhoneCode = async () => {
    try {
      const phone = await phoneForm.validateFields(['phone']);
      message.success('验证码已发送到您的手机');
    } catch (error) {
      message.error('请先输入正确的手机号');
    }
  };

  // 密码修改提交
  const handlePasswordFinish = async (values: any) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的新密码不一致');
      return;
    }
    message.success('密码修改成功');
    setPasswordModalVisible(false);
    passwordForm.resetFields();
  };

  const getData = () => [
    {
      title: '账户密码',
      description: (
        <>
          当前密码强度：
          {passwordStrengthLabel[pwdStrength]}
        </>
      ),
      actions: [
        <a key="Modify" onClick={() => setPasswordModalVisible(true)}>修改</a>
      ],
    },
    {
      title: '密保手机',
      description: `已绑定手机：${securePhone ? `${securePhone.slice(0, 3)}****${securePhone.slice(-4)}` : '-'}`,
      actions: [
        <a 
          key="Modify" 
          onClick={() => setPhoneModalVisible(true)}
        >
          修改
        </a>
      ],
    },
    {
      title: '工作邮箱',
      description: `已绑定邮箱：${workEmail ? workEmail.replace(/(^.).*(@.*$)/, '$1***$2') : '-'}`,
      actions: [
        <a 
          key="Modify" 
          onClick={() => setEmailModalVisible(true)}
        >
          修改
        </a>
      ],
    },
  ];

  const data = getData();
  
  return (
    <>
      <List<Unpacked<typeof data>>
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(item) => (
          <List.Item actions={item.actions}>
            <List.Item.Meta title={item.title} description={item.description} />
          </List.Item>
        )}
      />

      {/* 账户密码修改模态框 */}
      <Modal
        title="修改账户密码"
        open={passwordModalVisible}
        onCancel={() => setPasswordModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordFinish}
          onValuesChange={(changed) => {
            if (changed?.newPassword !== undefined) {
              setPwdStrength(computeStrength(changed.newPassword));
            }
          }}
        >
          <Form.Item
            name="oldPassword"
            label="原密码"
            rules={[{ required: true, message: '请输入原密码' }]}
          >
            <Input.Password size="large" placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[{ required: true, message: '请输入新密码' }]}
          >
            <Input.Password size="large" placeholder="请输入新密码" />
          </Form.Item>
          <div style={{ marginTop: -8, marginBottom: 8 }}>强度：{passwordStrengthLabel[pwdStrength]}</div>
          <Form.Item
            name="confirmPassword"
            label="确认新密码"
            dependencies={["newPassword"]}
            rules={[
              { required: true, message: '请再次输入新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的新密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password size="large" placeholder="请再次输入新密码" />
          </Form.Item>
          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit">
                确认修改
              </Button>
              <Button onClick={() => setPasswordModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 工作邮箱修改模态框 */}
      <Modal
        title="修改工作邮箱"
        open={emailModalVisible}
        onCancel={() => setEmailModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={emailForm}
          layout="vertical"
          onFinish={async (values) => {
            console.log('邮箱修改表单数据:', values);
            message.success('工作邮箱修改成功');
            setEmailModalVisible(false);
          }}
        >
          <Form.Item
            name="email"
            label="新邮箱地址"
            rules={[
              { required: true, message: '请输入邮箱地址' },
              { type: 'email', message: '请输入正确的邮箱格式' }
            ]}
          >
            <Input size="large" placeholder="请输入新的邮箱地址" />
          </Form.Item>
          <Form.Item
            name="captcha"
            label="验证码"
            rules={[
              { required: true, message: '请输入验证码' },
            ]}
          >
            <Input.Group compact>
              <Input size="large" style={{ width: '70%' }} placeholder="请输入验证码" />
              <Button
                size="large"
                style={{ width: '30%' }}
                onClick={handleSendEmailCode}
              >
                获取验证码
              </Button>
            </Input.Group>
          </Form.Item>
          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit">
                确认修改
              </Button>
              <Button onClick={() => setEmailModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 密保手机修改模态框 */}
      <Modal
        title="修改密保手机"
        open={phoneModalVisible}
        onCancel={() => setPhoneModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={phoneForm}
          layout="vertical"
          onFinish={async (values) => {
            console.log('手机修改表单数据:', values);
            message.success('密保手机修改成功');
            setPhoneModalVisible(false);
          }}
        >
          <Form.Item
            name="phone"
            label="新手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式' }
            ]}
          >
            <Input size="large" placeholder="请输入新的手机号" />
          </Form.Item>
          <Form.Item
            name="captcha"
            label="验证码"
            rules={[
              { required: true, message: '请输入验证码' },
            ]}
          >
            <Input.Group compact>
              <Input size="large" style={{ width: '70%' }} placeholder="请输入验证码" />
              <Button
                size="large"
                style={{ width: '30%' }}
                onClick={handleSendPhoneCode}
              >
                获取验证码
              </Button>
            </Input.Group>
          </Form.Item>
          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit">
                确认修改
              </Button>
              <Button onClick={() => setPhoneModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 已移除 MFA 相关功能 */}
    </>
  );
};

export default SecurityView;
