import React, { useState, useEffect } from 'react';
import { Layout, Menu, Breadcrumb, Avatar, Dropdown, Button, Space } from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
  SettingOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  FormOutlined,
  ScheduleOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppStore } from '@/stores/useAppStore';

const { Header, Sider, Content } = Layout;

interface MenuItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  path?: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    icon: <DashboardOutlined />,
    label: '首页仪表盘',
    path: '/',
  },
  {
    key: 'mediation',
    icon: <TeamOutlined />,
    label: '调解室排期',
    children: [
      {
        key: 'mediation-rooms',
        icon: <TeamOutlined />,
        label: '调解室管理',
        path: '/mediation-rooms',
      },
      {
        key: 'schedule-calendar',
        icon: <CalendarOutlined />,
        label: '排期日历',
        path: '/schedule-calendar',
      },
    ],
  },
  {
    key: 'cycle',
    icon: <SettingOutlined />,
    label: '周期生成',
    children: [
      {
        key: 'cycle-rules',
        icon: <SettingOutlined />,
        label: '周期规则',
        path: '/cycle-rules',
      },
      {
        key: 'batch-generate',
        icon: <FileTextOutlined />,
        label: '批量生成',
        path: '/batch-generate',
      },
    ],
  },
  {
    key: 'approval',
    icon: <CheckCircleOutlined />,
    label: '分支审批',
    children: [
      {
        key: 'approval-routes',
        icon: <CheckCircleOutlined />,
        label: '审批路由',
        path: '/approval-routes',
      },
      {
        key: 'approval-workflow',
        icon: <CheckCircleOutlined />,
        label: '审批流程',
        path: '/approval-workflow',
      },
    ],
  },
  {
    key: 'registration',
    icon: <FormOutlined />,
    label: '排期登记',
    children: [
      {
        key: 'schedule-apply',
        icon: <FormOutlined />,
        label: '排期申请',
        path: '/schedule-apply',
      },
      {
        key: 'my-schedules',
        icon: <ScheduleOutlined />,
        label: '我的排期',
        path: '/my-schedules',
      },
    ],
  },
];

const breadcrumbMap: Record<string, string[]> = {
  '/': ['首页仪表盘'],
  '/mediation-rooms': ['调解室排期', '调解室管理'],
  '/schedule-calendar': ['调解室排期', '排期日历'],
  '/cycle-rules': ['周期生成', '周期规则'],
  '/batch-generate': ['周期生成', '批量生成'],
  '/approval-routes': ['分支审批', '审批路由'],
  '/approval-workflow': ['分支审批', '审批流程'],
  '/schedule-apply': ['排期登记', '排期申请'],
  '/my-schedules': ['排期登记', '我的排期'],
};

const MainLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userInfo, logout } = useAuthStore();
  const { collapsed, toggleCollapsed, showMessage } = useAppStore();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    const pathname = location.pathname;
    setSelectedKeys([pathname]);

    for (const item of menuItems) {
      if (item.children) {
        const child = item.children.find((c) => c.path === pathname);
        if (child) {
          setOpenKeys([item.key]);
          break;
        }
      }
    }
  }, [location.pathname]);

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    showMessage('success', '退出登录成功');
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  const renderMenuItems = (items: MenuItem[]) =>
    items.map((item) => {
      if (item.children) {
        return {
          key: item.key,
          icon: item.icon,
          label: item.label,
          children: renderMenuItems(item.children),
        };
      }
      return {
        key: item.path,
        icon: item.icon,
        label: item.label,
      };
    });

  const breadcrumbItems = breadcrumbMap[location.pathname] || [];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
        <div className="flex items-center justify-center h-16 bg-[#1E3A8A] text-white font-bold text-lg overflow-hidden">
          {collapsed ? '法院' : '法院调解室管理系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKeys}
          openKeys={openKeys}
          onOpenChange={setOpenKeys}
          onClick={handleMenuClick}
          items={renderMenuItems(menuItems)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          }}
        >
          <div className="flex items-center gap-4">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleCollapsed}
              className="text-xl"
            />
            <Breadcrumb>
              {breadcrumbItems.map((item, index) => (
                <Breadcrumb.Item key={index}>{item}</Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </div>
          <div className="flex items-center gap-4">
            <Space>
              <span className="text-gray-600">{userInfo?.name}</span>
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <div className="flex items-center cursor-pointer gap-2 hover:bg-gray-100 px-3 py-2 rounded-md transition-colors">
                  <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#1E3A8A' }}
                  />
                  <span className="text-gray-700">{userInfo?.role || '用户'}</span>
                </div>
              </Dropdown>
            </Space>
          </div>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '24px',
            background: '#fff',
            borderRadius: '8px',
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
