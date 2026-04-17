import React, { useState } from 'react';
import { Drawer, Menu, Button } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from '@umijs/max';
import { useResponsive } from '@/utils/responsive';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  mobileNavButton: css`
    position: fixed;
    top: 16px;
    left: 16px;
    z-index: 1001;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorder};
    box-shadow: ${token.boxShadowSecondary};
    
    @media (min-width: 768px) {
      display: none;
    }
  `,
  
  mobileDrawer: css`
    .ant-drawer-body {
      padding: 0;
    }
    
    .ant-menu {
      border: none;
      
      .ant-menu-item {
        margin: 0;
        border-radius: 0;
        
        &:hover {
          background: ${token.colorBgTextHover};
        }
        
        &.ant-menu-item-selected {
          background: ${token.colorPrimaryBg};
          color: ${token.colorPrimary};
        }
      }
      
      .ant-menu-submenu {
        .ant-menu-submenu-title {
          margin: 0;
          border-radius: 0;
          
          &:hover {
            background: ${token.colorBgTextHover};
          }
        }
      }
    }
  `,
}));

interface MobileNavProps {
  menuItems: any[];
}

const MobileNav: React.FC<MobileNavProps> = ({ menuItems }) => {
  const { styles } = useStyles();
  const { isMobile } = useResponsive();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!isMobile) {
    return null;
  }

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
    setDrawerVisible(false);
  };

  const transformMenuItems = (items: any[]): any[] => {
    return items.map(item => {
      if (item.routes && item.routes.length > 0) {
        return {
          key: item.path,
          label: item.name,
          icon: item.icon,
          children: transformMenuItems(item.routes.filter((route: any) => !route.hideInMenu)),
        };
      }
      
      if (item.hideInMenu) {
        return null;
      }
      
      return {
        key: item.path,
        label: item.name,
        icon: item.icon,
      };
    }).filter(Boolean);
  };

  const menuData = transformMenuItems(menuItems);

  return (
    <>
      <Button
        className={styles.mobileNavButton}
        icon={<MenuOutlined />}
        onClick={() => setDrawerVisible(true)}
        size="large"
      />
      
      <Drawer
        title="导航菜单"
        placement="left"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={280}
        className={styles.mobileDrawer}
      >
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuData}
          onClick={handleMenuClick}
        />
      </Drawer>
    </>
  );
};

export default MobileNav;
