import { UploadOutlined } from '@ant-design/icons';
import {
  ProForm,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { Button, Input, message, Upload, Avatar, Row, Col, Card } from 'antd';
import React from 'react';
import { queryCurrent } from '../service';
import useStyles from './index.style';

const validatorPhone = (
  _rule: any,
  value: string[],
  callback: (message?: string) => void,
) => {
  if (!value || !Array.isArray(value)) {
    callback('请输入完整的手机号!');
    return;
  }
  if (!value[0]) {
    callback('请输入区号!');
    return;
  }
  if (!value[1]) {
    callback('请输入手机号!');
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(value[1])) {
    callback('请输入正确的手机号格式!');
    return;
  }
  callback();
};

const BaseView: React.FC = () => {
  const { styles } = useStyles();
  
  // 头像上传处理
  const handleAvatarUpload = (info: any) => {
    if (info.file.status === 'uploading') {
      return;
    }
    if (info.file.status === 'done') {
      message.success('头像上传成功');
    } else if (info.file.status === 'error') {
      message.error('头像上传失败');
    }
  };

  // 上传前校验
  const beforeUpload = (file: any) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('只能上传 JPG/PNG 格式的图片!');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB!');
      return false;
    }
    return true;
  };

  // 头像组件 方便以后独立，增加裁剪之类的功能
  const AvatarView = ({ avatar }: { avatar: string }) => (
    <>
      <div className={styles.avatar_title}>头像</div>
      <div className={styles.avatar}>
        <Avatar size={104} src={avatar} />
      </div>
      <Upload
        name="avatar"
        showUploadList={false}
        action="/api/upload/avatar"
        beforeUpload={beforeUpload}
        onChange={handleAvatarUpload}
      >
        <div className={styles.button_view}>
          <Button>
            <UploadOutlined />
            更换头像
          </Button>
        </div>
      </Upload>
    </>
  );
  
  const { data: currentUser, loading } = useRequest(() => {
    return queryCurrent();
  });
  
  const getAvatarURL = () => {
    if (currentUser) {
      if (currentUser.avatar) {
        return currentUser.avatar;
      }
      const url = 'https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png';
      return url;
    }
    return '';
  };
  
  const handleFinish = async (values: any) => {
    try {
      // 这里应该调用实际的API更新用户信息
      console.log('更新用户信息:', values);
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      message.success('更新基本信息成功');
      return true;
    } catch (error) {
      message.error('更新失败，请重试');
      return false;
    }
  };
  
  return (
    <div className={styles.baseView}>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          加载中...
        </div>
      ) : (
        <>
          <div className={styles.left}>
            <ProForm
              layout="vertical"
              onFinish={handleFinish}
              submitter={{
                searchConfig: {
                  submitText: '更新基本信息',
                },
                render: (_, dom) => (
                  <div style={{ textAlign: 'center', marginTop: 32 }}>
                    {dom[1]}
                  </div>
                ),
              }}
              initialValues={{
                ...currentUser,
                phone: currentUser?.phone?.split('-') || ['', ''],
                // 银行业务员工信息默认值
                username: currentUser?.username || 'newuser',
                employeeId: currentUser?.employeeId || '',
                department: currentUser?.department || '',
                position: currentUser?.position || '',
                branch: currentUser?.branch || '',
                employeeType: currentUser?.employeeType || '',
              }}
              hideRequiredMark
            >
              <Card title="银行业务员工信息" style={{ marginBottom: 24 }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <ProFormText
                      width="md"
                      name="username"
                      label="用户名"
                      disabled
                      tooltip="用户名不可修改"
                      fieldProps={{
                        style: { background: '#f5f5f5' }
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <ProFormText
                      width="md"
                      name="name"
                      label="姓名"
                      rules={[
                        {
                          required: true,
                          message: '请输入您的姓名!',
                        },
                        {
                          pattern: /^[\u4e00-\u9fa5a-zA-Z\s]{2,20}$/,
                          message: '姓名应为2-20位中文或英文!',
                        },
                      ]}
                    />
                  </Col>
                </Row>
              </Card>


            </ProForm>
          </div>
          <div className={styles.right}>
            <AvatarView avatar={getAvatarURL()} />
          </div>
        </>
      )}
    </div>
  );
};

export default BaseView;
