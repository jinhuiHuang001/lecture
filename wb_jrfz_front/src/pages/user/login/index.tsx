import {
  LockOutlined,
  MobileOutlined,
  UserOutlined,
  MailOutlined,
  BankOutlined,
  WechatOutlined,
  DingdingOutlined,
} from '@ant-design/icons';
import {
  LoginForm,
  ProFormCaptcha,
  ProFormCheckbox,
  ProFormText,
} from '@ant-design/pro-components';
import {
  Helmet,
  useModel,
  Link,
} from '@umijs/max';
import { Alert, App, Segmented, Button, Space } from 'antd';
import { createStyles } from 'antd-style';
import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Footer } from '@/components';
import { login, getCurrentUser } from '@/services/auth/api';
import type { LoginParams } from '@/services/auth/api';
import Settings from '../../../../config/defaultSettings';

const useStyles = createStyles(({ token }) => {
  return {
    action: {
      marginLeft: '8px',
      color: 'rgba(0, 0, 0, 0.2)',
      fontSize: '24px',
      verticalAlign: 'middle',
      cursor: 'pointer',
      transition: 'color 0.3s',
      '&:hover': {
        color: token.colorPrimaryActive,
      },
    },
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'auto',
      background: '#FAFBFB',
      position: 'relative',
    },
    loginForm: {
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
  };
});

// 移除ActionIcons组件，不再需要系统认证方式显示

const LoginMessage: React.FC<{
  content: string;
}> = ({ content }) => {
  return (
    <Alert
      style={{
        marginBottom: 24,
      }}
      message={content}
      type="error"
      showIcon
    />
  );
};

const Login: React.FC = () => {
  const isDev = process.env.NODE_ENV === 'development' || process.env.CI;
  const [userLoginState, setUserLoginState] = useState<{status?: string; message?: string}>({});
  const [loading, setLoading] = useState(false);
  const { initialState, setInitialState } = useModel('@@initialState');
  const { styles } = useStyles();
  const { message } = App.useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 鼠标跟随线条网效果
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置canvas尺寸
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 鼠标位置
    let mouseX = 0;
    let mouseY = 0;
    let isMouseMoving = false;
    let mouseTimeout: NodeJS.Timeout;

    // 线条点数组
    const points: Array<{ x: number; y: number; vx: number; vy: number }> = [];
    const numPoints = 50;

    // 初始化点
    for (let i = 0; i < numPoints; i++) {
      points.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    // 鼠标移动事件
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

    // 动画循环
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 更新点位置
      points.forEach((point, index) => {
        // 如果鼠标在移动，吸引点向鼠标移动
        if (isMouseMoving) {
          const dx = mouseX - point.x;
          const dy = mouseY - point.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 200) {
            point.vx += dx * 0.0001;
            point.vy += dy * 0.0001;
          }
        }

        // 更新位置
        point.x += point.vx;
        point.y += point.vy;

        // 边界检查
        if (point.x < 0 || point.x > canvas.width) point.vx *= -1;
        if (point.y < 0 || point.y > canvas.height) point.vy *= -1;

        // 限制速度
        point.vx *= 0.99;
        point.vy *= 0.99;
      });

      // 绘制线条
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

      // 绘制点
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

  const fetchUserInfo = async () => {
    try {
      const userInfo = await getCurrentUser();
      if (userInfo) {
        flushSync(() => {
          setInitialState((s) => ({
            ...s,
            currentUser: {
              ...userInfo,
              name: userInfo.username,
              avatar: userInfo.avatar,
            },
          }));
        });
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    if (loading) return;
    
    setLoading(true);
    try {
      // 构建登录请求参数
      const loginData: LoginParams = {
        username: values.username,
        password: values.password,
      };

      // 登录
      const response = await login(loginData);
      
      if (response.success && response.token) {
        // 登录成功
        message.success(response.message || '登录成功！');
        
        // 保存token到localStorage
        localStorage.setItem('token', response.token);
        
        // 获取用户信息
        try {
          await fetchUserInfo();
        } catch (error) {
          console.warn('获取用户信息失败，但登录成功:', error);
        }
        
        // 跳转到首页或重定向页面
        const urlParams = new URL(window.location.href).searchParams;
        const redirectUrl = urlParams.get('redirect') || '/dashboard';
        
        // 使用history.push而不是window.location.href
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
        return;
      }
      
      // 登录失败
      setUserLoginState({ status: 'error', message: response.message });
      message.error(response.message || '登录失败，请检查用户名和密码');
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || '登录失败，请重试！';
      setUserLoginState({ status: 'error', message: errorMessage });
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  const { status } = userLoginState;

  const LoginContent = () => (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
      <Helmet>
        <title>登录页 - {Settings.title}</title>
      </Helmet>
      <div
        style={{
          flex: '1',
          padding: '32px 0',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <LoginForm
          contentStyle={{
            minWidth: 480,
            maxWidth: '90vw',
            width: 520,
          }}
          className={styles.loginForm}
          logo={
            <div style={{ fontSize: '48px', color: '#1d39c4', marginBottom: '16px' }}>
              <BankOutlined />
            </div>
          }
          title="金融电诈数据追查系统"
          subTitle="Financial Fraud Data Investigation System"
          initialValues={{
            autoLogin: true,
          }}
          actions={null}
          submitter={{
            searchConfig: {
              submitText: '登录',
            },
            submitButtonProps: {
              loading: loading,
              size: 'large',
            },
          }}
          onFinish={async (values) => {
            await handleSubmit(values);
          }}
        >
          {status === 'error' && (
            <LoginMessage content={userLoginState.message || "用户名或密码错误"} />
          )}
          
          <ProFormText
            name="username"
            fieldProps={{
              size: 'large',
              prefix: <UserOutlined />,
              autoComplete: 'username',
            }}
            placeholder="请输入用户名"
            rules={[
              {
                required: true,
                message: '请输入用户名!',
              },
            ]}
          />
          <ProFormText.Password
            name="password"
            fieldProps={{
              size: 'large',
              prefix: <LockOutlined />,
              autoComplete: 'current-password',
            }}
            placeholder="请输入密码"
            rules={[
              {
                required: true,
                message: '请输入密码！',
              },
            ]}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <ProFormCheckbox noStyle name="autoLogin">
              自动登录
            </ProFormCheckbox>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Link to="/user/forgot-password">
                忘记密码
              </Link>
              <div>
                <span style={{ color: '#666' }}>还没有账号？</span>
                <Link to="/user/register" style={{ marginLeft: '8px' }}>
                  立即注册
                </Link>
              </div>
            </div>
          </div>
          {isDev && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <a
                onClick={() => {
                  localStorage.setItem('DEV_SKIP_AUTH', 'true');
                  window.location.href = '/dashboard';
                }}
              >
                免登录访问（开发环境）
              </a>
            </div>
          )}
        </LoginForm>
      </div>
      <Footer />
    </div>
  );

  return (
    <App>
      <LoginContent />
    </App>
  );
};

export default Login;
