import {
  LockOutlined,
  MailOutlined,
  BankOutlined,
} from '@ant-design/icons';
import {
  LoginForm,
  ProFormText,
} from '@ant-design/pro-components';
import {
  Helmet,
  Link,
  history,
} from '@umijs/max';
import { message, Steps } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState, useEffect, useRef } from 'react';
import { Footer } from '@/components';
import Settings from '../../../../config/defaultSettings';

const { Step } = Steps;

const useStyles = createStyles(({ token }) => {
  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'auto',
      background: '#FAFBFB',
      position: 'relative',
    },
    forgotForm: {
      background: 'rgba(255, 255, 255, 0.9)',
      borderRadius: '8px',
      boxShadow: '0 2px 8px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #f0f0f0',
      padding: '40px',
    },
    canvas: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 1,
    },
    steps: {
      marginBottom: '32px',
      '.ant-steps-item-title': {
        fontSize: '14px',
      },
    },
  };
});

const ForgotPassword: React.FC = () => {
  const { styles } = useStyles();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [email, setEmail] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  // 背景动画效果
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let mouseX = 0;
    let mouseY = 0;
    let isMouseMoving = false;
    let mouseTimeout: NodeJS.Timeout;

    const points: Array<{ x: number; y: number; vx: number; vy: number }> = [];
    const numPoints = 50;

    for (let i = 0; i < numPoints; i++) {
      points.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      isMouseMoving = true;
      
      clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        isMouseMoving = false;
      }, 100);
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      points.forEach((point) => {
        if (isMouseMoving) {
          const dx = mouseX - point.x;
          const dy = mouseY - point.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 200) {
            point.vx += dx * 0.0001;
            point.vy += dy * 0.0001;
          }
        }

        point.x += point.vx;
        point.y += point.vy;

        if (point.x < 0 || point.x > canvas.width) point.vx *= -1;
        if (point.y < 0 || point.y > canvas.height) point.vy *= -1;

        point.vx *= 0.99;
        point.vy *= 0.99;
      });

      ctx.strokeStyle = 'rgba(29, 57, 196, 0.1)';
      ctx.lineWidth = 1;

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = 'rgba(29, 57, 196, 0.3)';
      points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(mouseTimeout);
    };
  }, []);

  // 发送验证码（前端本地模拟）
  const handleSendCode = async (values: any) => {
    if (loading) return;
    setLoading(true);
    setTimeout(() => {
      setEmail(values.email);
      setVerificationSent(true);
      setCurrentStep(1);
      message.success('验证码已发送到您的邮箱，请查收');
      setLoading(false);
    }, 600);
  };

  // 重置密码（前端本地校验）
  const handleResetPassword = async (values: any) => {
    if (loading) return;
    
    const code: string = values.verificationCode || '';
    const isSixDigits = /^\d{6}$/.test(code);
    if (!isSixDigits) {
      message.error('验证码格式不正确，请输入6位数字');
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的密码不一致！');
      return;
    }
    if (!email) {
      message.error('邮箱信息缺失，请返回上一步重新获取验证码');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      message.success('密码重置成功！请使用新密码登录');
      setLoading(false);
      setTimeout(() => {
        history.push('/user/login');
      }, 800);
    }, 600);
  };

  const renderStepContent = () => {
    if (currentStep === 0) {
      return (
        <LoginForm
          contentStyle={{
            minWidth: 480,
            maxWidth: '90vw',
            width: 520,
          }}
          className={styles.forgotForm}
          logo={
            <div style={{ fontSize: '48px', color: '#1d39c4', marginBottom: '16px' }}>
              <BankOutlined />
            </div>
          }
          title="忘记密码"
          subTitle="请输入您的邮箱地址，我们将发送验证码"
          submitter={{
            searchConfig: {
              submitText: '发送验证码',
            },
            submitButtonProps: {
              loading: loading,
              size: 'large',
            },
          }}
          onFinish={handleSendCode}
        >
          <ProFormText
            name="email"
            fieldProps={{
              size: 'large',
              prefix: <MailOutlined />,
            }}
            placeholder="请输入邮箱地址"
            rules={[
              {
                required: true,
                message: '请输入邮箱地址!',
              },
              {
                type: 'email',
                message: '请输入正确的邮箱格式!',
              },
            ]}
          />
          
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <span style={{ color: '#666' }}>想起密码了？</span>
            <Link to="/user/login" style={{ marginLeft: '8px' }}>
              返回登录
            </Link>
          </div>
        </LoginForm>
      );
    }

    return (
      <LoginForm
        contentStyle={{
          minWidth: 480,
          maxWidth: '90vw',
          width: 520,
        }}
        className={styles.forgotForm}
        logo={
          <div style={{ fontSize: '48px', color: '#1d39c4', marginBottom: '16px' }}>
            <BankOutlined />
          </div>
        }
        title="重置密码"
        subTitle={`验证码已发送至 ${email}`}
        submitter={{
          searchConfig: {
            submitText: '重置密码',
          },
          submitButtonProps: {
            loading: loading,
            size: 'large',
          },
        }}
        onFinish={handleResetPassword}
      >
        <ProFormText
          name="verificationCode"
          fieldProps={{
            size: 'large',
            prefix: <MailOutlined />,
          }}
          placeholder="请输入验证码"
          rules={[
            {
              required: true,
              message: '请输入验证码!',
            },
          ]}
        />

        <ProFormText.Password
          name="newPassword"
          fieldProps={{
            size: 'large',
            prefix: <LockOutlined />,
          }}
          placeholder="请输入新密码"
          rules={[
            {
              required: true,
              message: '请输入新密码！',
            },
            {
              min: 6,
              message: '密码至少6位字符！',
            },
          ]}
        />

        <ProFormText.Password
          name="confirmPassword"
          fieldProps={{
            size: 'large',
            prefix: <LockOutlined />,
          }}
          placeholder="请确认新密码"
          rules={[
            {
              required: true,
              message: '请确认新密码！',
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致！'));
              },
            }),
          ]}
        />
        
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <span style={{ color: '#666' }}>没有收到验证码？</span>
          <a 
            onClick={() => {
              setCurrentStep(0);
              setVerificationSent(false);
            }}
            style={{ marginLeft: '8px', cursor: 'pointer' }}
          >
            重新发送
          </a>
        </div>
      </LoginForm>
    );
  };

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
      <Helmet>
        <title>忘记密码 - {Settings.title}</title>
      </Helmet>
      <div
        style={{
          flex: '1',
          padding: '32px 0',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div style={{ maxWidth: '520px', margin: '0 auto', marginBottom: '24px' }}>
          <Steps current={currentStep} className={styles.steps}>
            <Step title="输入邮箱" description="输入您的邮箱地址" />
            <Step title="重置密码" description="输入验证码和新密码" />
          </Steps>
        </div>
        
        {renderStepContent()}
      </div>
      <Footer />
    </div>
  );
};

export default ForgotPassword;