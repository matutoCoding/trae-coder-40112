import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Tag,
  Typography,
  Space,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Checkbox,
  TimePicker,
  Switch,
  message,
  Popconfirm,
  Empty,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs, { Dayjs } from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = TimePicker;
const { RangePicker: DateRangePicker } = DatePicker;

interface WeeklySchedule {
  [day: number]: {
    enabled: boolean;
    periods: {
      startTime: string;
      endTime: string;
    }[];
  };
}

interface CycleRule {
  id: string;
  name: string;
  roomId: string;
  roomName: string;
  weeklySchedule: WeeklySchedule;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  createdAt: string;
}

interface RuleFormValues {
  name: string;
  roomId: string;
  effectiveFrom: Dayjs;
  effectiveTo?: Dayjs;
  isActive: boolean;
  weeklySchedule: WeeklySchedule;
}

const weekDays = [
  { value: 1, label: "周一" },
  { value: 2, label: "周二" },
  { value: 3, label: "周三" },
  { value: 4, label: "周四" },
  { value: 5, label: "周五" },
  { value: 6, label: "周六" },
  { value: 0, label: "周日" },
];

const defaultWeeklySchedule: WeeklySchedule = {
  0: { enabled: false, periods: [] },
  1: { enabled: false, periods: [] },
  2: { enabled: false, periods: [] },
  3: { enabled: false, periods: [] },
  4: { enabled: false, periods: [] },
  5: { enabled: false, periods: [] },
  6: { enabled: false, periods: [] },
};

/**
 * 周期规则列表页面
 * 展示规则卡片，支持新增、编辑、删除规则，配置每周开放时段
 */
const CycleRuleList: React.FC = () => {
  const [rules, setRules] = useState<CycleRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<CycleRule | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [form] = Form.useForm<RuleFormValues>();

  const mockRooms = [
    { id: "1", name: "调解室1号" },
    { id: "2", name: "调解室2号" },
    { id: "3", name: "调解室3号" },
    { id: "4", name: "调解室4号" },
    { id: "5", name: "调解室5号" },
    { id: "6", name: "调解室6号" },
  ];

  useEffect(() => {
    fetchRules();
  }, []);

  /**
   * 获取周期规则列表
   */
  const fetchRules = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/cycle-rules");
      setRules(response.data.data || mockRules);
    } catch (error) {
      console.error("Fetch rules error:", error);
      setRules(mockRules);
    } finally {
      setLoading(false);
    }
  };

  const mockRules: CycleRule[] = [
    {
      id: "1",
      name: "常规工作时段规则",
      roomId: "1",
      roomName: "调解室1号",
      weeklySchedule: {
        1: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }, { startTime: "14:00", endTime: "17:30" }] },
        2: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }, { startTime: "14:00", endTime: "17:30" }] },
        3: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }, { startTime: "14:00", endTime: "17:30" }] },
        4: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }, { startTime: "14:00", endTime: "17:30" }] },
        5: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }, { startTime: "14:00", endTime: "16:00" }] },
        6: { enabled: false, periods: [] },
        0: { enabled: false, periods: [] },
      },
      effectiveFrom: "2024-01-01",
      isActive: true,
      createdAt: "2024-01-01",
    },
    {
      id: "2",
      name: "周末加班规则",
      roomId: "2",
      roomName: "调解室2号",
      weeklySchedule: {
        1: { enabled: false, periods: [] },
        2: { enabled: false, periods: [] },
        3: { enabled: false, periods: [] },
        4: { enabled: false, periods: [] },
        5: { enabled: false, periods: [] },
        6: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }] },
        0: { enabled: true, periods: [{ startTime: "09:00", endTime: "12:00" }] },
      },
      effectiveFrom: "2024-01-01",
      effectiveTo: "2024-12-31",
      isActive: true,
      createdAt: "2024-01-15",
    },
    {
      id: "3",
      name: "晚间调解规则",
      roomId: "3",
      roomName: "调解室3号",
      weeklySchedule: {
        1: { enabled: true, periods: [{ startTime: "18:00", endTime: "20:00" }] },
        2: { enabled: true, periods: [{ startTime: "18:00", endTime: "20:00" }] },
        3: { enabled: true, periods: [{ startTime: "18:00", endTime: "20:00" }] },
        4: { enabled: false, periods: [] },
        5: { enabled: false, periods: [] },
        6: { enabled: false, periods: [] },
        0: { enabled: false, periods: [] },
      },
      effectiveFrom: "2024-02-01",
      isActive: false,
      createdAt: "2024-02-01",
    },
  ];

  /**
   * 打开新增弹窗
   */
  const handleAdd = () => {
    setEditingRule(null);
    setSelectedDay(1);
    form.resetFields();
    form.setFieldsValue({
      isActive: true,
      weeklySchedule: defaultWeeklySchedule,
    });
    setModalVisible(true);
  };

  /**
   * 打开编辑弹窗
   */
  const handleEdit = (rule: CycleRule) => {
    setEditingRule(rule);
    setSelectedDay(1);
    form.setFieldsValue({
      name: rule.name,
      roomId: rule.roomId,
      effectiveFrom: dayjs(rule.effectiveFrom),
      effectiveTo: rule.effectiveTo ? dayjs(rule.effectiveTo) : undefined,
      isActive: rule.isActive,
      weeklySchedule: rule.weeklySchedule,
    });
    setModalVisible(true);
  };

  /**
   * 提交表单
   */
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const submitData = {
        ...values,
        effectiveFrom: values.effectiveFrom.format("YYYY-MM-DD"),
        effectiveTo: values.effectiveTo?.format("YYYY-MM-DD"),
      };

      if (editingRule) {
        await axios.put(`/api/cycle-rules/${editingRule.id}`, submitData);
        message.success("更新成功");
      } else {
        await axios.post("/api/cycle-rules", submitData);
        message.success("创建成功");
      }

      setModalVisible(false);
      fetchRules();
    } catch (error) {
      console.error("Submit rule error:", error);
      message.error(editingRule ? "更新失败" : "创建失败");
    }
  };

  /**
   * 删除规则
   */
  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/cycle-rules/${id}`);
      message.success("删除成功");
      fetchRules();
    } catch (error) {
      console.error("Delete rule error:", error);
      message.error("删除失败");
    }
  };

  /**
   * 切换规则状态
   */
  const handleToggleStatus = async (rule: CycleRule) => {
    try {
      await axios.patch(`/api/cycle-rules/${rule.id}/toggle`);
      message.success(rule.isActive ? "已停用" : "已启用");
      fetchRules();
    } catch (error) {
      console.error("Toggle status error:", error);
      message.error("操作失败");
    }
  };

  /**
   * 获取某天的时段显示文本
   */
  const getDayPeriodsText = (day: number, schedule: WeeklySchedule) => {
    const daySchedule = schedule[day];
    if (!daySchedule?.enabled || daySchedule.periods.length === 0) {
      return null;
    }
    return daySchedule.periods
      .map((p) => `${p.startTime}-${p.endTime}`)
      .join("、");
  };

  /**
   * 规则卡片组件
   */
  const RuleCard: React.FC<{ rule: CycleRule }> = ({ rule }) => {
    const activeDays = weekDays.filter(
      (day) => rule.weeklySchedule[day.value]?.enabled
    );

    return (
      <Card
        className="h-full hover:shadow-md transition-shadow"
        title={
          <div className="flex items-center justify-between">
            <Space>
              <Text className="font-medium text-lg">{rule.name}</Text>
              <Tag color={rule.isActive ? "success" : "default"}>
                {rule.isActive ? "已启用" : "已停用"}
              </Tag>
            </Space>
          </div>
        }
        extra={
          <Space size="small">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(rule)}
              className="!text-[#1E3A8A] !p-0"
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除"
              description="删除后数据不可恢复，确定要删除吗？"
              onConfirm={() => handleDelete(rule.id)}
              okText="确定"
              cancelText="取消"
              okButtonProps={{ className: "!bg-[#1E3A8A]" }}
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<DeleteOutlined />}
                className="!p-0"
              >
                删除
              </Button>
            </Popconfirm>
          </Space>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center text-gray-600">
            <EnvironmentOutlined className="mr-2 text-[#1E3A8A]" />
            <Text>{rule.roomName}</Text>
          </div>

          <div className="flex items-center text-gray-600">
            <CalendarOutlined className="mr-2 text-[#1E3A8A]" />
            <Text>
              {rule.effectiveFrom}
              {rule.effectiveTo ? ` 至 ${rule.effectiveTo}` : " 至今"}
            </Text>
          </div>

          <div className="border-t pt-3">
            <div className="flex items-center mb-2">
              <ClockCircleOutlined className="mr-2 text-[#1E3A8A]" />
              <Text className="font-medium">每周开放时段</Text>
            </div>
            <div className="space-y-1">
              {activeDays.length > 0 ? (
                activeDays.map((day) => {
                  const periodsText = getDayPeriodsText(day.value, rule.weeklySchedule);
                  return periodsText ? (
                    <div key={day.value} className="flex justify-between text-sm">
                      <span className="text-gray-500 w-12">{day.label}</span>
                      <span className="text-gray-700">{periodsText}</span>
                    </div>
                  ) : null;
                })
              ) : (
                <Text type="secondary">暂无开放时段</Text>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t">
            <Text type="secondary" className="text-xs">
              创建于 {rule.createdAt}
            </Text>
            <Switch
              checked={rule.isActive}
              onChange={() => handleToggleStatus(rule)}
              checkedChildren={<CheckCircleOutlined />}
              unCheckedChildren={<CloseCircleOutlined />}
            />
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Card className="border-0 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Title level={4} className="!mb-0 !text-[#1E3A8A]">
              周期规则管理
            </Title>
            <Text type="secondary">配置调解室每周开放时段规则</Text>
          </div>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchRules}
              className="!border-[#1E3A8A] !text-[#1E3A8A]"
            >
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              className="!bg-[#1E3A8A]"
            >
              新增规则
            </Button>
          </Space>
        </div>
      </Card>

      {rules.length > 0 ? (
        <Row gutter={[16, 16]}>
          {rules.map((rule) => (
            <Col xs={24} sm={12} lg={8} key={rule.id}>
              <RuleCard rule={rule} />
            </Col>
          ))}
        </Row>
      ) : (
        <Card className="border-0 shadow-sm">
          <Empty
            description="暂无周期规则"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={handleAdd} className="!bg-[#1E3A8A]">
              立即创建
            </Button>
          </Empty>
        </Card>
      )}

      <Modal
        title={
          <Title level={5} className="!mb-0 !text-[#1E3A8A]">
            {editingRule ? "编辑周期规则" : "新增周期规则"}
          </Title>
        }
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText={editingRule ? "保存" : "创建"}
        cancelText="取消"
        okButtonProps={{ className: "!bg-[#1E3A8A]" }}
        width={700}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ isActive: true, weeklySchedule: defaultWeeklySchedule }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="规则名称"
                rules={[{ required: true, message: "请输入规则名称" }]}
              >
                <Input placeholder="请输入规则名称" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="roomId"
                label="适用调解室"
                rules={[{ required: true, message: "请选择调解室" }]}
              >
                <Select placeholder="请选择调解室">
                  {mockRooms.map((room) => (
                    <Option key={room.id} value={room.id}>
                      {room.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="effectiveFrom"
                label="生效日期"
                rules={[{ required: true, message: "请选择生效日期" }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  placeholder="请选择生效日期"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="effectiveTo" label="失效日期（可选）">
                <DatePicker
                  style={{ width: "100%" }}
                  placeholder="请选择失效日期"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="isActive"
            label="是否启用"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="启用"
              unCheckedChildren="停用"
              className="bg-[#1E3A8A]"
            />
          </Form.Item>

          <div className="mb-4">
            <Text className="font-medium">每周开放时段配置</Text>
            <Text type="secondary" className="ml-2 text-sm">
              选择星期几并设置开放时段
            </Text>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {weekDays.map((day) => {
              const schedule = form.getFieldValue("weeklySchedule");
              const isSelected = selectedDay === day.value;
              const isEnabled = schedule?.[day.value]?.enabled;

              return (
                <Button
                  key={day.value}
                  type={isSelected ? "primary" : "default"}
                  onClick={() => setSelectedDay(day.value)}
                  className={
                    isEnabled
                      ? isSelected
                        ? "!bg-[#1E3A8A] !border-[#1E3A8A]"
                        : "!border-green-500 !text-green-600"
                      : ""
                  }
                >
                  {day.label}
                  {isEnabled && (
                    <CheckCircleOutlined className="ml-1 text-green-500" />
                  )}
                </Button>
              );
            })}
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <Form.Item
              name={["weeklySchedule", selectedDay, "enabled"]}
              label={`启用${weekDays.find((d) => d.value === selectedDay)?.label}开放`}
              valuePropName="checked"
            >
              <Checkbox className="text-base">
                启用该日开放时段
              </Checkbox>
            </Form.Item>

            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue }) => {
                const isEnabled = getFieldValue([
                  "weeklySchedule",
                  selectedDay,
                  "enabled",
                ]);

                if (!isEnabled) {
                  return (
                    <Text type="secondary" className="text-sm">
                      请先启用该日开放
                    </Text>
                  );
                }

                return (
                  <Form.List name={["weeklySchedule", selectedDay, "periods"]}>
                    {(fields, { add, remove }) => (
                      <div className="space-y-3">
                        {fields.map((field, index) => (
                          <div key={field.key} className="flex items-center gap-2">
                            <Form.Item
                              {...field}
                              name={[field.name, "startTime"]}
                              rules={[
                                { required: true, message: "请选择开始时间" },
                              ]}
                              className="!mb-0 !flex-1"
                            >
                              <TimePicker
                                format="HH:mm"
                                placeholder="开始时间"
                                style={{ width: "100%" }}
                              />
                            </Form.Item>
                            <span className="text-gray-400">至</span>
                            <Form.Item
                              {...field}
                              name={[field.name, "endTime"]}
                              rules={[
                                { required: true, message: "请选择结束时间" },
                              ]}
                              className="!mb-0 !flex-1"
                            >
                              <TimePicker
                                format="HH:mm"
                                placeholder="结束时间"
                                style={{ width: "100%" }}
                              />
                            </Form.Item>
                            {fields.length > 1 && (
                              <Button
                                type="text"
                                danger
                                onClick={() => remove(field.name)}
                              >
                                删除
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="dashed"
                          onClick={() => add({ startTime: "", endTime: "" })}
                          block
                          icon={<PlusOutlined />}
                          className="!border-[#1E3A8A] !text-[#1E3A8A]"
                        >
                          添加时段
                        </Button>
                      </div>
                    )}
                  </Form.List>
                );
              }}
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default CycleRuleList;
