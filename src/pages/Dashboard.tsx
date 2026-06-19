import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  List,
  Tag,
  Avatar,
  Table,
  Typography,
  Space,
  Button,
} from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  RiseOutlined,
  RightOutlined,
} from "@ant-design/icons";
import ReactECharts from "echarts-for-react";
import axios from "axios";
import dayjs from "dayjs";

const { Title, Text } = Typography;

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  suffix?: string;
  trend?: string;
}

interface ScheduleItem {
  id: string;
  caseName: string;
  roomName: string;
  time: string;
  status: string;
}

interface ApprovalItem {
  id: string;
  caseName: string;
  applicant: string;
  submitTime: string;
  status: string;
}

interface RoomUsageData {
  name: string;
  value: number;
}

/**
 * 首页仪表盘
 * 展示统计卡片、今日排期、待办审批和使用率图表
 */
const Dashboard: React.FC = () => {
  const [todaySchedule, setTodaySchedule] = useState<ScheduleItem[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<ApprovalItem[]>([]);
  const [stats, setStats] = useState({
    todaySchedule: 0,
    pendingApproval: 0,
    roomCount: 0,
    usageRate: 0,
  });
  const [roomUsageData, setRoomUsageData] = useState<RoomUsageData[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  /**
   * 获取仪表盘数据
   */
  const fetchDashboardData = async () => {
    try {
      const [statsRes, scheduleRes, approvalRes, usageRes] = await Promise.all([
        axios.get("/api/dashboard/stats"),
        axios.get("/api/dashboard/today-schedule"),
        axios.get("/api/dashboard/pending-approvals"),
        axios.get("/api/dashboard/room-usage"),
      ]);

      setStats(statsRes.data.data || {
        todaySchedule: 12,
        pendingApproval: 8,
        roomCount: 6,
        usageRate: 78,
      });
      setTodaySchedule(scheduleRes.data.data || mockScheduleData);
      setPendingApprovals(approvalRes.data.data || mockApprovalData);
      setRoomUsageData(usageRes.data.data || mockUsageData);
    } catch (error) {
      console.error("Fetch dashboard data error:", error);
      setStats({
        todaySchedule: 12,
        pendingApproval: 8,
        roomCount: 6,
        usageRate: 78,
      });
      setTodaySchedule(mockScheduleData);
      setPendingApprovals(mockApprovalData);
      setRoomUsageData(mockUsageData);
    }
  };

  const mockScheduleData: ScheduleItem[] = [
    { id: "1", caseName: "张三诉李四合同纠纷案", roomName: "调解室1号", time: "09:00-10:30", status: "ongoing" },
    { id: "2", caseName: "王五与赵六离婚纠纷案", roomName: "调解室2号", time: "10:00-11:30", status: "scheduled" },
    { id: "3", caseName: "某某公司劳动争议案", roomName: "调解室3号", time: "14:00-16:00", status: "scheduled" },
    { id: "4", caseName: "陈七与吴八债务纠纷案", roomName: "调解室1号", time: "15:00-16:30", status: "scheduled" },
  ];

  const mockApprovalData: ApprovalItem[] = [
    { id: "1", caseName: "张三诉李四合同纠纷案", applicant: "李法官", submitTime: "2024-01-15 09:30", status: "pending" },
    { id: "2", caseName: "王五与赵六离婚纠纷案", applicant: "王法官", submitTime: "2024-01-15 10:15", status: "pending" },
    { id: "3", caseName: "某某公司劳动争议案", applicant: "张法官", submitTime: "2024-01-15 11:00", status: "pending" },
  ];

  const mockUsageData: RoomUsageData[] = [
    { name: "周一", value: 65 },
    { name: "周二", value: 78 },
    { name: "周三", value: 82 },
    { name: "周四", value: 70 },
    { name: "周五", value: 85 },
    { name: "周六", value: 45 },
    { name: "周日", value: 30 },
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      ongoing: "processing",
      scheduled: "blue",
      completed: "success",
      cancelled: "default",
      pending: "orange",
    };
    return colors[status] || "default";
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      ongoing: "进行中",
      scheduled: "已排期",
      completed: "已完成",
      cancelled: "已取消",
      pending: "待审批",
    };
    return texts[status] || status;
  };

  /**
   * 统计卡片组件
   */
  const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, suffix = "", trend }) => (
    <Card className="h-full border-0 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <Text className="text-gray-500 text-sm">{title}</Text>
          <div className="mt-2">
            <span className="text-3xl font-bold" style={{ color }}>{value}</span>
            <span className="text-gray-500 ml-1">{suffix}</span>
          </div>
          {trend && (
            <div className="mt-1 text-green-500 text-sm flex items-center">
              <RiseOutlined className="mr-1" />
              {trend}
            </div>
          )}
        </div>
        <Avatar
          size={56}
          style={{ backgroundColor: `${color}20`, color }}
          className="flex items-center justify-center"
        >
          {icon}
        </Avatar>
      </div>
    </Card>
  );

  /**
   * 使用率图表配置
   */
  const getUsageChartOption = () => ({
    tooltip: {
      trigger: "axis",
      formatter: "{b}: {c}%",
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: roomUsageData.map((item) => item.name),
      axisLine: { lineStyle: { color: "#E5E7EB" } },
      axisLabel: { color: "#6B7280" },
    },
    yAxis: {
      type: "value",
      max: 100,
      axisLine: { lineStyle: { color: "#E5E7EB" } },
      axisLabel: { color: "#6B7280", formatter: "{value}%" },
      splitLine: { lineStyle: { color: "#F3F4F6" } },
    },
    series: [
      {
        type: "bar",
        data: roomUsageData.map((item) => item.value),
        barWidth: "40%",
        itemStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#1E3A8A" },
              { offset: 1, color: "#3B82F6" },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
    ],
  });

  const scheduleColumns = [
    {
      title: "案件名称",
      dataIndex: "caseName",
      key: "caseName",
      ellipsis: true,
    },
    {
      title: "调解室",
      dataIndex: "roomName",
      key: "roomName",
    },
    {
      title: "时段",
      dataIndex: "time",
      key: "time",
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <Title level={3} className="!mb-1 !text-[#1E3A8A]">
          工作台
        </Title>
        <Text className="text-gray-500">
          {dayjs().format("YYYY年MM月DD日")} 欢迎回来
        </Text>
      </div>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日排期"
            value={stats.todaySchedule}
            icon={<CalendarOutlined style={{ fontSize: 24 }} />}
            color="#1E3A8A"
            suffix="场"
            trend="较昨日 +3"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="待审批"
            value={stats.pendingApproval}
            icon={<ClockCircleOutlined style={{ fontSize: 24 }} />}
            color="#F59E0B"
            suffix="项"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="调解室数量"
            value={stats.roomCount}
            icon={<TeamOutlined style={{ fontSize: 24 }} />}
            color="#10B981"
            suffix="间"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="使用率"
            value={stats.usageRate}
            icon={<RiseOutlined style={{ fontSize: 24 }} />}
            color="#8B5CF6"
            suffix="%"
            trend="较上周 +5%"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title="今日排期"
            extra={
              <Button type="link" className="!text-[#1E3A8A]">
                查看全部 <RightOutlined />
              </Button>
            }
            className="border-0 shadow-sm"
          >
            <Table
              columns={scheduleColumns}
              dataSource={todaySchedule}
              rowKey="id"
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="待办审批"
            extra={
              <Button type="link" className="!text-[#1E3A8A]">
                更多 <RightOutlined />
              </Button>
            }
            className="border-0 shadow-sm mb-6"
          >
            <List
              dataSource={pendingApprovals}
              renderItem={(item) => (
                <List.Item className="px-0">
                  <List.Item.Meta
                    avatar={<Avatar style={{ backgroundColor: "#1E3A8A" }}>{item.applicant[0]}</Avatar>}
                    title={
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate max-w-[180px]">{item.caseName}</span>
                        <Tag color="orange">待审批</Tag>
                      </div>
                    }
                    description={
                      <Space direction="vertical" size={0}>
                        <Text className="text-sm text-gray-500">申请人：{item.applicant}</Text>
                        <Text className="text-xs text-gray-400">{item.submitTime}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          <Card
            title="本周使用率统计"
            className="border-0 shadow-sm"
          >
            <ReactECharts
              option={getUsageChartOption()}
              style={{ height: 280 }}
              notMerge={true}
              lazyUpdate={true}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
