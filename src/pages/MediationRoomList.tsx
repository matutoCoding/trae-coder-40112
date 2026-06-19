import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  Popconfirm,
  message,
  Typography,
  Card,
  Row,
  Col,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  VideoCameraOutlined,
  AudioOutlined,
  WifiOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface MediationRoom {
  id: string;
  name: string;
  location: string;
  capacity: number;
  facilities: string[];
  status: string;
  description?: string;
  createdAt: string;
}

interface RoomFormValues {
  name: string;
  location: string;
  capacity: number;
  facilities: string[];
  status: string;
  description?: string;
}

const facilityOptions = [
  { label: "高清摄像头", value: "camera", icon: <VideoCameraOutlined /> },
  { label: "会议麦克风", value: "microphone", icon: <AudioOutlined /> },
  { label: "无线网络", value: "wifi", icon: <WifiOutlined /> },
  { label: "投影仪", value: "projector", icon: "📽️" },
  { label: "电子白板", value: "whiteboard", icon: "📋" },
  { label: "录音设备", value: "recorder", icon: "🎙️" },
];

/**
 * 调解室管理页面
 * 展示调解室列表，支持搜索、新增、编辑、删除功能
 */
const MediationRoomList: React.FC = () => {
  const [rooms, setRooms] = useState<MediationRoom[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<MediationRoom | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [form] = Form.useForm<RoomFormValues>();

  useEffect(() => {
    fetchRooms();
  }, []);

  /**
   * 获取调解室列表
   */
  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/mediation-rooms");
      setRooms(response.data.data || mockRooms);
    } catch (error) {
      console.error("Fetch rooms error:", error);
      setRooms(mockRooms);
    } finally {
      setLoading(false);
    }
  };

  const mockRooms: MediationRoom[] = [
    {
      id: "1",
      name: "调解室1号",
      location: "A座3楼301",
      capacity: 10,
      facilities: ["camera", "microphone", "wifi", "projector"],
      status: "active",
      description: "主要用于民商事案件调解",
      createdAt: "2024-01-01",
    },
    {
      id: "2",
      name: "调解室2号",
      location: "A座3楼302",
      capacity: 8,
      facilities: ["camera", "microphone", "wifi"],
      status: "active",
      description: "家庭纠纷专用调解室",
      createdAt: "2024-01-02",
    },
    {
      id: "3",
      name: "调解室3号",
      location: "A座3楼303",
      capacity: 15,
      facilities: ["camera", "microphone", "wifi", "projector", "whiteboard", "recorder"],
      status: "active",
      description: "大型多功能调解室",
      createdAt: "2024-01-03",
    },
    {
      id: "4",
      name: "调解室4号",
      location: "A座3楼304",
      capacity: 6,
      facilities: ["camera", "microphone", "wifi"],
      status: "inactive",
      description: "小型私密调解室",
      createdAt: "2024-01-04",
    },
    {
      id: "5",
      name: "调解室5号",
      location: "B座2楼201",
      capacity: 12,
      facilities: ["camera", "microphone", "wifi", "projector", "recorder"],
      status: "active",
      description: "远程调解专用室",
      createdAt: "2024-01-05",
    },
    {
      id: "6",
      name: "调解室6号",
      location: "B座2楼202",
      capacity: 8,
      facilities: ["camera", "microphone", "wifi", "whiteboard"],
      status: "maintenance",
      description: "劳动争议调解室",
      createdAt: "2024-01-06",
    },
  ];

  /**
   * 打开新增弹窗
   */
  const handleAdd = () => {
    setEditingRoom(null);
    form.resetFields();
    setModalVisible(true);
  };

  /**
   * 打开编辑弹窗
   */
  const handleEdit = (room: MediationRoom) => {
    setEditingRoom(room);
    form.setFieldsValue({
      name: room.name,
      location: room.location,
      capacity: room.capacity,
      facilities: room.facilities,
      status: room.status,
      description: room.description,
    });
    setModalVisible(true);
  };

  /**
   * 提交表单
   */
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (editingRoom) {
        await axios.put(`/api/mediation-rooms/${editingRoom.id}`, values);
        message.success("更新成功");
      } else {
        await axios.post("/api/mediation-rooms", values);
        message.success("创建成功");
      }

      setModalVisible(false);
      fetchRooms();
    } catch (error) {
      console.error("Submit room error:", error);
      message.error(editingRoom ? "更新失败" : "创建失败");
    }
  };

  /**
   * 删除调解室
   */
  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/mediation-rooms/${id}`);
      message.success("删除成功");
      fetchRooms();
    } catch (error) {
      console.error("Delete room error:", error);
      message.error("删除失败");
    }
  };

  /**
   * 搜索过滤
   */
  const filteredRooms = rooms.filter(
    (room) =>
      room.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      room.location.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: "success",
      inactive: "default",
      maintenance: "orange",
    };
    return colors[status] || "default";
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      active: "正常",
      inactive: "停用",
      maintenance: "维护中",
    };
    return texts[status] || status;
  };

  const getFacilityLabel = (value: string) => {
    const facility = facilityOptions.find((f) => f.value === value);
    return facility ? facility.label : value;
  };

  const columns = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      width: 150,
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
    {
      title: "位置",
      dataIndex: "location",
      key: "location",
      width: 150,
    },
    {
      title: "容量",
      dataIndex: "capacity",
      key: "capacity",
      width: 100,
      render: (capacity: number) => `${capacity}人`,
    },
    {
      title: "设施",
      dataIndex: "facilities",
      key: "facilities",
      render: (facilities: string[]) => (
        <Space wrap size={[4, 4]}>
          {facilities.map((f) => (
            <Tag key={f} color="blue" className="!mb-0">
              {getFacilityLabel(f)}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: "操作",
      key: "actions",
      width: 160,
      fixed: "right" as const,
      render: (_: unknown, record: MediationRoom) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            className="!text-[#1E3A8A] !p-0"
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="删除后数据不可恢复，确定要删除吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ className: "!bg-[#1E3A8A]" }}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />} className="!p-0">
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Card className="border-0 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <div>
            <Title level={4} className="!mb-0 !text-[#1E3A8A]">
              调解室管理
            </Title>
          </div>
          <Row gutter={[8, 8]} className="!m-0">
            <Col className="!p-0">
              <Input
                placeholder="搜索名称或位置"
                prefix={<SearchOutlined className="text-gray-400" />}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-64"
                allowClear
              />
            </Col>
            <Col className="!p-0">
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={fetchRooms}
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
                  新增调解室
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        <Table
          columns={columns}
          dataSource={filteredRooms}
          rowKey="id"
          loading={loading}
          scroll={{ x: 800 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title={
          <Title level={5} className="!mb-0 !text-[#1E3A8A]">
            {editingRoom ? "编辑调解室" : "新增调解室"}
          </Title>
        }
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText={editingRoom ? "保存" : "创建"}
        cancelText="取消"
        okButtonProps={{ className: "!bg-[#1E3A8A]" }}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: "active", capacity: 10 }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="调解室名称"
                rules={[{ required: true, message: "请输入调解室名称" }]}
              >
                <Input placeholder="请输入调解室名称" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="location"
                label="位置"
                rules={[{ required: true, message: "请输入位置" }]}
              >
                <Input placeholder="例如：A座3楼301" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="capacity"
                label="容纳人数"
                rules={[{ required: true, message: "请输入容纳人数" }]}
              >
                <InputNumber
                  min={1}
                  max={50}
                  placeholder="请输入人数"
                  className="w-full"
                  addonAfter="人"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: "请选择状态" }]}
              >
                <Select>
                  <Option value="active">正常</Option>
                  <Option value="inactive">停用</Option>
                  <Option value="maintenance">维护中</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="facilities"
            label="设施配置"
            rules={[{ required: true, message: "请选择设施" }]}
          >
            <Select mode="multiple" placeholder="请选择设施" allowClear>
              {facilityOptions.map((option) => (
                <Option key={option.value} value={option.value}>
                  <Space>
                    <span>{option.icon}</span>
                    <span>{option.label}</span>
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="description" label="备注说明">
            <TextArea rows={3} placeholder="请输入备注说明（选填）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MediationRoomList;
