import React, { useState, useEffect } from "react";
import {
  Card,
  Form,
  Select,
  DatePicker,
  Button,
  Typography,
  Space,
  Table,
  Tag,
  Progress,
  Steps,
  message,
  Row,
  Col,
  Statistic,
  Alert,
  Divider,
  Empty,
} from "antd";
import {
  ThunderboltOutlined,
  CalendarOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs, { Dayjs } from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { Step } = Steps;

interface CycleRule {
  id: string;
  name: string;
  roomName: string;
}

interface GeneratePreview {
  date: string;
  dayOfWeek: string;
  roomName: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface GenerateResult {
  total: number;
  success: number;
  failed: number;
  details: {
    date: string;
    roomName: string;
    time: string;
    status: "success" | "failed";
    message?: string;
  }[];
}

interface GenerateFormValues {
  ruleId: string;
  dateRange: [Dayjs, Dayjs];
}

type StepStatus = "process" | "wait" | "finish" | "error";

/**
 * 批量生成页面
 * 选择周期规则和日期范围，预览生成结果，确认生成，显示进度
 */
const BatchGenerate: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [stepStatus, setStepStatus] = useState<StepStatus[]>(["process", "wait", "wait"]);
  const [rules, setRules] = useState<CycleRule[]>([]);
  const [previewData, setPreviewData] = useState<GeneratePreview[]>([]);
  const [generateResult, setGenerateResult] = useState<GenerateResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [form] = Form.useForm<GenerateFormValues>();

  const mockRules: CycleRule[] = [
    { id: "1", name: "常规工作时段规则", roomName: "调解室1号" },
    { id: "2", name: "周末加班规则", roomName: "调解室2号" },
    { id: "3", name: "晚间调解规则", roomName: "调解室3号" },
  ];

  useEffect(() => {
    fetchRules();
  }, []);

  /**
   * 获取周期规则列表
   */
  const fetchRules = async () => {
    try {
      const response = await axios.get("/api/cycle-rules");
      setRules(response.data.data || mockRules);
    } catch (error) {
      console.error("Fetch rules error:", error);
      setRules(mockRules);
    }
  };

  /**
   * 预览生成结果
   */
  const handlePreview = async () => {
    try {
      const values = await form.validateFields();

      const startDate = values.dateRange[0];
      const endDate = values.dateRange[1];

      const mockPreview: GeneratePreview[] = [];
      const weekDayMap = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

      let currentDate = startDate.clone();
      let index = 0;

      while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, "day")) {
        const dayOfWeek = currentDate.day();

        if (values.ruleId === "1") {
          if (dayOfWeek >= 1 && dayOfWeek <= 5) {
            mockPreview.push({
              date: currentDate.format("YYYY-MM-DD"),
              dayOfWeek: weekDayMap[dayOfWeek],
              roomName: "调解室1号",
              startTime: "09:00",
              endTime: "12:00",
              status: "available",
            });
            mockPreview.push({
              date: currentDate.format("YYYY-MM-DD"),
              dayOfWeek: weekDayMap[dayOfWeek],
              roomName: "调解室1号",
              startTime: "14:00",
              endTime: "17:30",
              status: "available",
            });
          }
        } else if (values.ruleId === "2") {
          if (dayOfWeek === 6 || dayOfWeek === 0) {
            mockPreview.push({
              date: currentDate.format("YYYY-MM-DD"),
              dayOfWeek: weekDayMap[dayOfWeek],
              roomName: "调解室2号",
              startTime: "09:00",
              endTime: "12:00",
              status: "available",
            });
          }
        } else if (values.ruleId === "3") {
          if (dayOfWeek >= 1 && dayOfWeek <= 3) {
            mockPreview.push({
              date: currentDate.format("YYYY-MM-DD"),
              dayOfWeek: weekDayMap[dayOfWeek],
              roomName: "调解室3号",
              startTime: "18:00",
              endTime: "20:00",
              status: "available",
            });
          }
        }

        currentDate = currentDate.add(1, "day");
        index++;
      }

      setPreviewData(mockPreview);

      if (mockPreview.length === 0) {
        message.warning("当前规则在所选日期范围内无可生成的时段");
        return;
      }

      setCurrentStep(1);
      setStepStatus(["finish", "process", "wait"]);
      message.success(`共生成 ${mockPreview.length} 个可预约时段`);
    } catch (error) {
      console.error("Preview error:", error);
      message.error("预览失败，请检查输入");
    }
  };

  /**
   * 确认生成
   */
  const handleGenerate = async () => {
    setIsGenerating(true);
    setProgress(0);
    setCurrentStep(2);
    setStepStatus(["finish", "finish", "process"]);

    const total = previewData.length;
    const resultDetails: GenerateResult["details"] = [];

    for (let i = 0; i < total; i++) {
      await new Promise((resolve) => setTimeout(resolve, 100));

      const preview = previewData[i];
      const isSuccess = Math.random() > 0.1;

      resultDetails.push({
        date: preview.date,
        roomName: preview.roomName,
        time: `${preview.startTime}-${preview.endTime}`,
        status: isSuccess ? "success" : "failed",
        message: isSuccess ? undefined : "时段已存在",
      });

      setProgress(Math.round(((i + 1) / total) * 100));
    }

    const successCount = resultDetails.filter((d) => d.status === "success").length;
    const failedCount = total - successCount;

    setGenerateResult({
      total,
      success: successCount,
      failed: failedCount,
      details: resultDetails,
    });

    setStepStatus(["finish", "finish", successCount > 0 ? "finish" : "error"]);
    setIsGenerating(false);

    if (failedCount === 0) {
      message.success(`成功生成 ${successCount} 个时段`);
    } else {
      message.warning(`生成完成：成功 ${successCount} 个，失败 ${failedCount} 个`);
    }
  };

  /**
   * 重新开始
   */
  const handleReset = () => {
    setCurrentStep(0);
    setStepStatus(["process", "wait", "wait"]);
    setPreviewData([]);
    setGenerateResult(null);
    setProgress(0);
    form.resetFields();
  };

  /**
   * 返回上一步
   */
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      const newStatus: StepStatus[] = ["process", "wait", "wait"];
      for (let i = 0; i < currentStep - 1; i++) {
        newStatus[i] = "finish";
      }
      setStepStatus(newStatus);
    }
  };

  const previewColumns = [
    {
      title: "日期",
      dataIndex: "date",
      key: "date",
      width: 120,
    },
    {
      title: "星期",
      dataIndex: "dayOfWeek",
      key: "dayOfWeek",
      width: 80,
    },
    {
      title: "调解室",
      dataIndex: "roomName",
      key: "roomName",
      width: 120,
    },
    {
      title: "开始时间",
      dataIndex: "startTime",
      key: "startTime",
      width: 100,
    },
    {
      title: "结束时间",
      dataIndex: "endTime",
      key: "endTime",
      width: 100,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: string) => <Tag color="success">可预约</Tag>,
    },
  ];

  const resultColumns = [
    {
      title: "日期",
      dataIndex: "date",
      key: "date",
      width: 120,
    },
    {
      title: "调解室",
      dataIndex: "roomName",
      key: "roomName",
      width: 120,
    },
    {
      title: "时段",
      dataIndex: "time",
      key: "time",
      width: 150,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: string) =>
        status === "success" ? (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            成功
          </Tag>
        ) : (
          <Tag color="error">失败</Tag>
        ),
    },
    {
      title: "说明",
      dataIndex: "message",
      key: "message",
      render: (text?: string) => text || "-",
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Card className="border-0 shadow-sm">
        <div className="mb-6">
          <Title level={4} className="!mb-0 !text-[#1E3A8A]">
            <ThunderboltOutlined className="mr-2" />
            批量生成可预约时段
          </Title>
          <Text type="secondary">根据周期规则批量生成调解室可预约时段</Text>
        </div>

        <Steps current={currentStep} status={stepStatus[2]} className="mb-8">
          <Step
            status={stepStatus[0]}
            title="选择规则与日期"
            icon={<CalendarOutlined />}
          />
          <Step
            status={stepStatus[1]}
            title="预览生成结果"
            icon={<EyeOutlined />}
          />
          <Step
            status={stepStatus[2]}
            title="确认生成"
            icon={<ThunderboltOutlined />}
          />
        </Steps>

        {currentStep === 0 && (
          <Card bordered className="bg-gray-50">
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="ruleId"
                    label="选择周期规则"
                    rules={[{ required: true, message: "请选择周期规则" }]}
                  >
                    <Select
                      placeholder="请选择周期规则"
                      size="large"
                      showSearch
                      optionFilterProp="children"
                    >
                      {rules.map((rule) => (
                        <Option key={rule.id} value={rule.id}>
                          <Space>
                            <span>{rule.name}</span>
                            <Tag color="blue">{rule.roomName}</Tag>
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="dateRange"
                    label="选择日期范围"
                    rules={[{ required: true, message: "请选择日期范围" }]}
                  >
                    <RangePicker
                      style={{ width: "100%" }}
                      size="large"
                      placeholder={["开始日期", "结束日期"]}
                      disabledDate={(current) =>
                        current && current.isBefore(dayjs().startOf("day"))
                      }
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Alert
                message="温馨提示"
                description="系统将根据所选周期规则的开放时段配置，在指定日期范围内批量生成可预约时段。"
                type="info"
                showIcon
                icon={<InfoCircleOutlined />}
                className="mb-4"
              />

              <div className="flex justify-end">
                <Space>
                  <Button icon={<ReloadOutlined />} onClick={handleReset}>
                    重置
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    icon={<ArrowRightOutlined />}
                    onClick={handlePreview}
                    className="!bg-[#1E3A8A]"
                  >
                    预览结果
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>
        )}

        {currentStep === 1 && (
          <div>
            <Card bordered className="mb-4">
              <Row gutter={16}>
                <Col xs={24} sm={8}>
                  <Statistic
                    title="将生成时段总数"
                    value={previewData.length}
                    suffix="个"
                    valueStyle={{ color: "#1E3A8A" }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic
                    title="涉及天数"
                    value={new Set(previewData.map((p) => p.date)).size}
                    suffix="天"
                    valueStyle={{ color: "#10B981" }}
                  />
                </Col>
                <Col xs={24} sm={8}>
                  <Statistic
                    title="涉及调解室"
                    value={new Set(previewData.map((p) => p.roomName)).size}
                    suffix="间"
                    valueStyle={{ color: "#8B5CF6" }}
                  />
                </Col>
              </Row>
            </Card>

            <Card bordered className="mb-4">
              <Table
                columns={previewColumns}
                dataSource={previewData}
                rowKey={(record, index) => `${record.date}-${record.startTime}-${index}`}
                size="small"
                scroll={{ y: 400 }}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 条记录`,
                }}
              />
            </Card>

            <div className="flex justify-end">
              <Space>
                <Button onClick={handleBack}>返回上一步</Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<ThunderboltOutlined />}
                  onClick={handleGenerate}
                  className="!bg-[#1E3A8A]"
                >
                  确认生成
                </Button>
              </Space>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div>
            {isGenerating && (
              <Card bordered className="mb-4">
                <div className="text-center py-8">
                  <ThunderboltOutlined
                    className="text-5xl text-[#1E3A8A] mb-4 animate-pulse"
                  />
                  <Title level={4} className="!mb-4">
                    正在生成时段...
                  </Title>
                  <div className="max-w-md mx-auto">
                    <Progress
                      percent={progress}
                      status="active"
                      strokeColor={{
                        "0%": "#1E3A8A",
                        "100%": "#3B82F6",
                      }}
                    />
                    <Text type="secondary" className="mt-2 block">
                      已完成 {Math.round((previewData.length * progress) / 100)} /{" "}
                      {previewData.length} 个时段
                    </Text>
                  </div>
                </div>
              </Card>
            )}

            {generateResult && (
              <div>
                <Card bordered className="mb-4">
                  <Row gutter={16}>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="总时段数"
                        value={generateResult.total}
                        suffix="个"
                        valueStyle={{ color: "#1E3A8A" }}
                      />
                    </Col>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="成功生成"
                        value={generateResult.success}
                        suffix="个"
                        valueStyle={{ color: "#10B981" }}
                        prefix={<CheckCircleOutlined />}
                      />
                    </Col>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="生成失败"
                        value={generateResult.failed}
                        suffix="个"
                        valueStyle={{ color: generateResult.failed > 0 ? "#EF4444" : "#9CA3AF" }}
                      />
                    </Col>
                  </Row>

                  {generateResult.failed > 0 && (
                    <Alert
                      message="部分时段生成失败"
                      description="失败的时段可能已存在或与其他时段冲突，请检查下表详情。"
                      type="warning"
                      showIcon
                      className="mt-4"
                    />
                  )}
                </Card>

                <Card bordered className="mb-4">
                  <Table
                    columns={resultColumns}
                    dataSource={generateResult.details}
                    rowKey={(record, index) => `${record.date}-${record.time}-${index}`}
                    size="small"
                    scroll={{ y: 400 }}
                    pagination={{
                      pageSize: 10,
                      showSizeChanger: true,
                      showTotal: (total) => `共 ${total} 条记录`,
                    }}
                  />
                </Card>

                <div className="flex justify-end">
                  <Space>
                    <Button onClick={handleReset}>
                      继续生成
                    </Button>
                  </Space>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default BatchGenerate;
