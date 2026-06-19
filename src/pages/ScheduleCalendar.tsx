import React, { useState } from "react";
import {
  Calendar,
  Badge,
  Card,
  Typography,
  Tag,
  Space,
  Button,
  Radio,
  Modal,
  Descriptions,
  Row,
  Col,
  Select,
} from "antd";
import { CalendarOutlined, ReloadOutlined, InfoCircleOutlined } from "@ant-design/icons";
import type { CalendarProps } from "antd";
import dayjs, { Dayjs } from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;

type ViewMode = "month" | "week" | "day";

interface ScheduleEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  roomName: string;
  status: "available" | "booked" | "pending";
  caseName?: string;
  applicant?: string;
  caseType?: string;
}

/**
 * 排期日历页面
 * 展示调解室排期，支持月/周/日视图切换，不同颜色区分状态
 */
const ScheduleCalendar: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [filterRoom, setFilterRoom] = useState<string>("all");

  const mockEvents: ScheduleEvent[] = [
    {
      id: "1",
      title: "张三诉李四合同纠纷案",
      date: dayjs().format("YYYY-MM-DD"),
      startTime: "09:00",
      endTime: "10:30",
      roomName: "调解室1号",
      status: "booked",
      caseName: "张三诉李四合同纠纷案",
      applicant: "李法官",
      caseType: "合同纠纷",
    },
    {
      id: "2",
      title: "可预约时段",
      date: dayjs().format("YYYY-MM-DD"),
      startTime: "14:00",
      endTime: "15:30",
      roomName: "调解室1号",
      status: "available",
    },
    {
      id: "3",
      title: "王五与赵六离婚纠纷案",
      date: dayjs().format("YYYY-MM-DD"),
      startTime: "10:00",
      endTime: "11:30",
      roomName: "调解室2号",
      status: "pending",
      caseName: "王五与赵六离婚纠纷案",
      applicant: "王法官",
      caseType: "婚姻家庭",
    },
    {
      id: "4",
      title: "某某公司劳动争议案",
      date: dayjs().add(1, "day").format("YYYY-MM-DD"),
      startTime: "09:00",
      endTime: "11:00",
      roomName: "调解室3号",
      status: "booked",
      caseName: "某某公司劳动争议案",
      applicant: "张法官",
      caseType: "劳动争议",
    },
    {
      id: "5",
      title: "可预约时段",
      date: dayjs().add(1, "day").format("YYYY-MM-DD"),
      startTime: "14:00",
      endTime: "17:00",
      roomName: "调解室2号",
      status: "available",
    },
    {
      id: "6",
      title: "陈七与吴八债务纠纷案",
      date: dayjs().add(2, "day").format("YYYY-MM-DD"),
      startTime: "15:00",
      endTime: "16:30",
      roomName: "调解室1号",
      status: "pending",
      caseName: "陈七与吴八债务纠纷案",
      applicant: "刘法官",
      caseType: "债务纠纷",
    },
    {
      id: "7",
      title: "可预约时段",
      date: dayjs().add(3, "day").format("YYYY-MM-DD"),
      startTime: "09:00",
      endTime: "12:00",
      roomName: "调解室5号",
      status: "available",
    },
    {
      id: "8",
      title: "某知识产权纠纷案",
      date: dayjs().add(3, "day").format("YYYY-MM-DD"),
      startTime: "14:00",
      endTime: "16:00",
      roomName: "调解室3号",
      status: "booked",
      caseName: "某知识产权纠纷案",
      applicant: "赵法官",
      caseType: "知识产权",
    },
  ];

  const rooms = ["调解室1号", "调解室2号", "调解室3号", "调解室4号", "调解室5号", "调解室6号"];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      available: "success",
      booked: "error",
      pending: "warning",
    };
    return colors[status] || "default";
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      available: "可预约",
      booked: "已预约",
      pending: "审批中",
    };
    return texts[status] || status;
  };

  const getStatusBgColor = (status: string) => {
    const colors: Record<string, string> = {
      available: "bg-green-100 border-green-300 text-green-800",
      booked: "bg-red-100 border-red-300 text-red-800",
      pending: "bg-orange-100 border-orange-300 text-orange-800",
    };
    return colors[status] || "bg-gray-100";
  };

  /**
   * 获取指定日期的事件
   */
  const getEventsForDate = (date: Dayjs) => {
    const dateStr = date.format("YYYY-MM-DD");
    return mockEvents.filter(
      (event) =>
        event.date === dateStr &&
        (filterRoom === "all" || event.roomName === filterRoom)
    );
  };

  /**
   * 点击日期查看详情
   */
  const handleDateSelect: CalendarProps<Dayjs>["onSelect"] = (date) => {
    setSelectedDate(date);
  };

  /**
   * 点击事件查看详情
   */
  const handleEventClick = (event: ScheduleEvent) => {
    setSelectedEvent(event);
    setDetailModalVisible(true);
  };

  /**
   * 月视图单元格渲染
   */
  const monthCellRender = (value: Dayjs) => {
    const events = getEventsForDate(value);
    if (events.length === 0) return null;

    return (
      <div className="mt-1">
        {events.slice(0, 3).map((event) => (
          <div
            key={event.id}
            onClick={(e) => {
              e.stopPropagation();
              handleEventClick(event);
            }}
            className={`text-xs px-1 py-0.5 mb-1 rounded cursor-pointer truncate border ${getStatusBgColor(event.status)}`}
          >
            {event.startTime} {event.title}
          </div>
        ))}
        {events.length > 3 && (
          <div className="text-xs text-gray-500 text-center">
            +{events.length - 3} 更多
          </div>
        )}
      </div>
    );
  };

  /**
   * 渲染日期单元格内容
   */
  const dateCellRender = (value: Dayjs) => {
    const events = getEventsForDate(value);
    return (
      <ul className="list-none p-0 m-0">
        {events.slice(0, 2).map((event) => (
          <li key={event.id}>
            <Badge
              status={getStatusColor(event.status) as any}
              text={
                <span className="text-xs truncate inline-block max-w-[120px] align-middle">
                  {event.startTime} {event.title}
                </span>
              }
              className="w-full"
            />
          </li>
        ))}
      </ul>
    );
  };

  /**
   * 渲染周视图
   */
  const renderWeekView = () => {
    const startOfWeek = selectedDate.startOf("week");
    const days = Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, "day"));

    return (
      <div className="border rounded-lg overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border-b">
          {days.map((day) => (
            <div
              key={day.format("YYYY-MM-DD")}
              className={`p-3 text-center border-r last:border-r-0 ${
                day.isSame(dayjs(), "day") ? "bg-[#1E3A8A] text-white" : ""
              }`}
            >
              <div className="font-medium">{day.format("ddd")}</div>
              <div className="text-xl">{day.format("DD")}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 min-h-[500px]">
          {days.map((day) => {
            const dayEvents = getEventsForDate(day);
            return (
              <div
                key={day.format("YYYY-MM-DD")}
                className="border-r last:border-r-0 p-2 min-h-[500px]"
              >
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => handleEventClick(event)}
                    className={`p-2 mb-2 rounded text-xs cursor-pointer transition-all hover:shadow-md border ${getStatusBgColor(event.status)}`}
                  >
                    <div className="font-medium truncate">{event.title}</div>
                    <div className="text-xs opacity-80">
                      {event.startTime}-{event.endTime}
                    </div>
                    <div className="text-xs opacity-80">{event.roomName}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /**
   * 渲染日视图
   */
  const renderDayView = () => {
    const timeSlots = Array.from({ length: 12 }, (_, i) => {
      const hour = 8 + i;
      return `${hour.toString().padStart(2, "0")}:00`;
    });
    const dayEvents = getEventsForDate(selectedDate);

    return (
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-gray-50 border-b p-4 text-center">
          <Text className="text-lg font-medium">
            {selectedDate.format("YYYY年MM月DD日 dddd")}
          </Text>
        </div>
        <div className="max-h-[600px] overflow-y-auto">
          {timeSlots.map((time) => {
            const slotEvents = dayEvents.filter((e) => e.startTime <= time && e.endTime > time);
            return (
              <div key={time} className="flex border-b last:border-b-0">
                <div className="w-20 p-3 bg-gray-50 border-r text-sm text-gray-500 text-center">
                  {time}
                </div>
                <div className="flex-1 p-2 min-h-[60px]">
                  {slotEvents.length > 0 ? (
                    slotEvents.map((event, idx) => (
                      <div
                        key={`${event.id}-${idx}`}
                        onClick={() => handleEventClick(event)}
                        className={`p-2 rounded text-sm cursor-pointer transition-all hover:shadow-md border ${getStatusBgColor(event.status)}`}
                      >
                        <div className="font-medium">{event.title}</div>
                        <div className="text-xs opacity-80">
                          {event.startTime}-{event.endTime} | {event.roomName}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex items-center text-gray-300 text-sm">
                      暂无排期
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Card className="border-0 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <div>
            <Title level={4} className="!mb-0 !text-[#1E3A8A]">
              <CalendarOutlined className="mr-2" />
              排期日历
            </Title>
          </div>
          <Space wrap>
            <Select
              value={filterRoom}
              onChange={setFilterRoom}
              className="w-40"
              placeholder="选择调解室"
            >
              <Option value="all">全部调解室</Option>
              {rooms.map((room) => (
                <Option key={room} value={room}>{room}</Option>
              ))}
            </Select>
            <Radio.Group
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="month">月视图</Radio.Button>
              <Radio.Button value="week">周视图</Radio.Button>
              <Radio.Button value="day">日视图</Radio.Button>
            </Radio.Group>
            <Button
              icon={<ReloadOutlined />}
              className="!border-[#1E3A8A] !text-[#1E3A8A]"
            >
              刷新
            </Button>
          </Space>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
          <Text className="text-sm text-gray-600">状态说明：</Text>
          <Space size="middle">
            <Tag color="success">可预约</Tag>
            <Tag color="error">已预约</Tag>
            <Tag color="warning">审批中</Tag>
          </Space>
          <div className="ml-auto text-sm text-gray-500">
            <InfoCircleOutlined className="mr-1" />
            点击时段可查看详情
          </div>
        </div>

        {viewMode === "month" && (
          <Calendar
            value={selectedDate}
            onSelect={handleDateSelect}
            onPanelChange={(date) => setSelectedDate(date)}
            dateCellRender={dateCellRender}
            monthCellRender={monthCellRender}
            cellRender={monthCellRender as any}
          />
        )}

        {viewMode === "week" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <Button onClick={() => setSelectedDate(selectedDate.subtract(1, "week"))}>
                上一周
              </Button>
              <Text className="text-lg font-medium">
                {selectedDate.startOf("week").format("YYYY年MM月DD日")} -{" "}
                {selectedDate.endOf("week").format("MM月DD日")}
              </Text>
              <Button onClick={() => setSelectedDate(selectedDate.add(1, "week"))}>
                下一周
              </Button>
            </div>
            {renderWeekView()}
          </div>
        )}

        {viewMode === "day" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <Button onClick={() => setSelectedDate(selectedDate.subtract(1, "day"))}>
                上一天
              </Button>
              <Button onClick={() => setSelectedDate(dayjs())}>
                今天
              </Button>
              <Button onClick={() => setSelectedDate(selectedDate.add(1, "day"))}>
                下一天
              </Button>
            </div>
            {renderDayView()}
          </div>
        )}
      </Card>

      <Modal
        title={
          <Title level={5} className="!mb-0 !text-[#1E3A8A]">
            时段详情
          </Title>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={
          <div className="flex justify-end gap-2">
            {selectedEvent?.status === "available" && (
              <Button type="primary" className="!bg-[#1E3A8A]">
                立即预约
              </Button>
            )}
            <Button onClick={() => setDetailModalVisible(false)}>关闭</Button>
          </div>
        }
        width={600}
      >
        {selectedEvent && (
          <div>
            <Row className="mb-4">
              <Col span={24}>
                <Space className="mb-2">
                  <Text className="text-lg font-medium">{selectedEvent.title}</Text>
                  <Tag color={getStatusColor(selectedEvent.status)}>
                    {getStatusText(selectedEvent.status)}
                  </Tag>
                </Space>
              </Col>
            </Row>

            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="调解室">
                {selectedEvent.roomName}
              </Descriptions.Item>
              <Descriptions.Item label="日期">
                {selectedEvent.date}
              </Descriptions.Item>
              <Descriptions.Item label="开始时间">
                {selectedEvent.startTime}
              </Descriptions.Item>
              <Descriptions.Item label="结束时间">
                {selectedEvent.endTime}
              </Descriptions.Item>
              {selectedEvent.caseName && (
                <Descriptions.Item label="案件名称" span={2}>
                  {selectedEvent.caseName}
                </Descriptions.Item>
              )}
              {selectedEvent.caseType && (
                <Descriptions.Item label="案件类型">
                  {selectedEvent.caseType}
                </Descriptions.Item>
              )}
              {selectedEvent.applicant && (
                <Descriptions.Item label="申请人">
                  {selectedEvent.applicant}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ScheduleCalendar;
