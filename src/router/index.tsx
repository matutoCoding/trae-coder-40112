import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import MainLayout from '@/layouts/MainLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import MediationRoomList from '@/pages/MediationRoomList';
import ScheduleCalendar from '@/pages/ScheduleCalendar';
import CycleRuleList from '@/pages/CycleRuleList';
import BatchGenerate from '@/pages/BatchGenerate';

interface RouteConfig {
  path: string;
  element: React.ReactNode;
  children?: RouteConfig[];
  meta?: {
    title?: string;
    requiresAuth?: boolean;
  };
}

interface AuthRouteProps {
  children: React.ReactNode;
}

const AuthRoute: React.FC<AuthRouteProps> = ({ children }) => {
  const location = useLocation();
  const isAuthenticated = localStorage.getItem('auth-storage')
    ? JSON.parse(localStorage.getItem('auth-storage')!).state.isAuthenticated
    : false;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};



const ApprovalRoutesPage: React.FC = () => (
  <div>
    <h2 className="text-2xl font-bold mb-4">审批路由</h2>
    <p className="text-gray-600">路由条件配置、审批分支设定、条件表达式</p>
  </div>
);

const ApprovalWorkflowPage: React.FC = () => (
  <div>
    <h2 className="text-2xl font-bold mb-4">审批流程</h2>
    <p className="text-gray-600">我的待办、审批操作、审批链可视化展示</p>
  </div>
);

const ScheduleApplyPage: React.FC = () => (
  <div>
    <h2 className="text-2xl font-bold mb-4">排期申请</h2>
    <p className="text-gray-600">选择时段、案件信息录入、案件号关联</p>
  </div>
);

const MySchedulesPage: React.FC = () => (
  <div>
    <h2 className="text-2xl font-bold mb-4">我的排期</h2>
    <p className="text-gray-600">排期列表、状态跟踪、取消/变更申请</p>
  </div>
);

const routes: RouteConfig[] = [
  {
    path: '/login',
    element: <Login />,
    meta: { requiresAuth: false, title: '登录' },
  },
  {
    path: '/',
    element: (
      <AuthRoute>
        <MainLayout />
      </AuthRoute>
    ),
    children: [
      {
        path: '',
        element: <Dashboard />,
        meta: { requiresAuth: true, title: '首页仪表盘' },
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
        meta: { requiresAuth: true, title: '首页仪表盘' },
      },
      {
        path: 'mediation-rooms',
        element: <MediationRoomList />,
        meta: { requiresAuth: true, title: '调解室管理' },
      },
      {
        path: 'schedule-calendar',
        element: <ScheduleCalendar />,
        meta: { requiresAuth: true, title: '排期日历' },
      },
      {
        path: 'cycle-rules',
        element: <CycleRuleList />,
        meta: { requiresAuth: true, title: '周期规则' },
      },
      {
        path: 'batch-generate',
        element: <BatchGenerate />,
        meta: { requiresAuth: true, title: '批量生成' },
      },
      {
        path: 'approval-routes',
        element: <ApprovalRoutesPage />,
        meta: { requiresAuth: true, title: '审批路由' },
      },
      {
        path: 'approval-workflow',
        element: <ApprovalWorkflowPage />,
        meta: { requiresAuth: true, title: '审批流程' },
      },
      {
        path: 'schedule-apply',
        element: <ScheduleApplyPage />,
        meta: { requiresAuth: true, title: '排期申请' },
      },
      {
        path: 'my-schedules',
        element: <MySchedulesPage />,
        meta: { requiresAuth: true, title: '我的排期' },
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
];

export default routes;
export { AuthRoute };
