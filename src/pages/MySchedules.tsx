import { useState, useEffect } from 'react'
import {
  Table,
  Button,
  Drawer,
  Descriptions,
  Space,
  Tag,
  Typography,
  Card,
  Empty,
  message,
  Popconfirm,
  Input,
  Select,
  Form,
  DatePicker,
  Row,
  Col,
  Divider,
  Progress,
  Alert,
} from 'antd'
import {
  EyeOutlined,
  CloseOutlined,
  SearchOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import PageHeader from '@/components/PageHeader'
import StatusTag from '@/components/StatusTag'
import ApprovalTimeline from '@/components/ApprovalTimeline'
import type {
  ScheduleApplication,
  ApprovalRecord,
  ApprovalStep,
  ApplicationStatus,
} from '../../api/types'
import axios from 'axios'

const { RangePicker } = DatePicker
const { Option } = Select
const { Title, Text } = Typography

interface SearchFormData {
  caseNumber?: string
  status?: ApplicationStatus
  dateRange?: [dayjs.Dayjs, dayjs.Dayjs]
}

interface DetailData {
  application: ScheduleApplication
  steps: ApprovalStep[]
  records: ApprovalRecord[]
}

const currentUser = {
  id: 'user-001',
  name: '张三',
}

const mockApplications: ScheduleApplication[] = [
  {
    id: 'app-001',
    caseNumber: '民一初字第2024-001号',
    caseType: '民事',
    caseName: '张三诉李四合同纠纷案',
    amount: 50000,
    applicantId: 'user-001',
    applicantName: '张三',
    department: '民事审判庭',
    slotId: 'slot-001',
    roomId: 'room-001',
    date: new Date(),
    startTime: '09:00',
    endTime: '10:30',
    participants: ['张三', '李四', '王法官'],
    remarks: '需要准备合同原件',
    status: 'pending',
    currentStep: 1,
    approvalRouteId: 'route-001',
    approvalBranchId: 'branch-001',
    approvalRecords: [
      {
        id: 'record-001',
        applicationId: 'app-001',
        stepOrder: 0,
        stepName: '书记员审核',
        approverId: 'user-002',
        approverName: '李书记员',
        action: 'approve',
        opinion: '材料齐全，同意',
        createdAt: new Date(Date.now() - 3600000),
      },
    ],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'app-002',
    caseNumber: '民一初字第2024-002号',
    caseType: '劳动争议',
    caseName: '王五诉某公司劳动争议案',
    amount: 120000,
    applicantId: 'user-001',
    applicantName: '张三',
    department: '民事审判庭',
    slotId: 'slot-005',
    roomId: 'room-002',
    date: new Date(Date.now() + 86400000),
    startTime: '09:00',
    endTime: '10:30',
    participants: ['王五', '公司代表', '赵法官'],
    remarks: '',
    status: 'approved',
    currentStep: 3,
    approvalRouteId: 'route-001',
    approvalBranchId: 'branch-001',
    approvalRecords: [
      {
        id: 'record-002',
        applicationId: 'app-002',
        stepOrder: 0,
        stepName: '书记员审核',
        approverId: 'user-002',
        approverName: '李书记员',
        action: 'approve',
        opinion: '同意',
        createdAt: new Date(Date.now() - 172800000),
      },
      {
        id: 'record-003',
        applicationId: 'app-002',
        stepOrder: 1,
        stepName: '法官审批',
        approverId: 'user-003',
        approverName: '王法官',
        action: 'approve',
        opinion: '同意安排',
        createdAt: new Date(Date.now() - 129600000),
      },
      {
        id: 'record-004',
        applicationId: 'app-002',
        stepOrder: 2,
        stepName: '审批员最终确认',
        approverId: 'user-004',
        approverName: '赵审批员',
        action: 'approve',
        opinion: '通过',
        createdAt: new Date(Date.now() - 86400000),
      },
    ],
    createdAt: new Date(Date.now() - 259200000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'app-003',
    caseNumber: '民二初字第2024-001号',
    caseType: '商事',
    caseName: '甲公司诉乙公司买卖合同纠纷案',
    amount: 500000,
    applicantId: 'user-001',
    applicantName: '张三',
    department: '民事审判庭',
    slotId: 'slot-007',
    roomId: 'room-003',
    date: new Date(Date.now() + 172800000),
    startTime: '09:00',
    endTime: '12:00',
    participants: ['甲公司律师', '乙公司律师', '张法官', '书记员'],
    remarks: '需要视频会议设备',
    status: 'rejected',
    currentStep: 1,
    approvalRouteId: 'route-001',
    approvalBranchId: 'branch-001',
    approvalRecords: [
      {
        id: 'record-005',
        applicationId: 'app-003',
        stepOrder: 0,
        stepName: '书记员审核',
        approverId: 'user-002',
        approverName: '李书记员',
        action: 'approve',
        opinion: '材料齐全',
        createdAt: new Date(Date.now() - 259200000),
      },
      {
        id: 'record-006',
        applicationId: 'app-003',
        stepOrder: 1,
        stepName: '法官审批',
        approverId: 'user-003',
        approverName: '王法官',
        action: 'reject',
        opinion: '该时段已有安排，请重新选择时段',
        createdAt: new Date(Date.now() - 216000000),
      },
    ],
    createdAt: new Date(Date.now() - 345600000),
    updatedAt: new Date(Date.now() - 216000000),
  },
  {
    id: 'app-004',
    caseNumber: '知民初字第2024-001号',
    caseType: '知识产权',
    caseName: '赵某诉某出版社著作权侵权案',
    amount: 80000,
    applicantId: 'user-001',
    applicantName: '张三',
    department: '民事审判庭',
    slotId: 'slot-002',
    roomId: 'room-001',
    date: new Date(Date.now() - 86400000),
    startTime: '10:30',
    endTime: '12:00',
    participants: ['赵某', '出版社代表', '刘法官'],
    remarks: '',
    status: 'cancelled',
    currentStep: 0,
    approvalRouteId: 'route-001',
    approvalBranchId: 'branch-001',
    approvalRecords: [],
    createdAt: new Date(Date.now() - 432000000),
    updatedAt: new Date(Date.now() - 302400000),
  },
]

export default function MySchedules() {
  const [applications, setApplications] = useState<ScheduleApplication[]>(mockApplications)
  const [filteredApplications, setFilteredApplications] = useState<ScheduleApplication[]>(mockApplications)
  const [loading, setLoading] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [detailData, setDetailData] = useState<DetailData | null>(null)
  const [cancelModalVisible, setCancelModalVisible] = useState(false)
  const [cancelApplication, setCancelApplication] = useState<ScheduleApplication | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [searchForm] = Form.useForm<SearchFormData>()

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      setApplications(mockApplications)
      setFilteredApplications(mockApplications)
    } catch (error) {
      message.error('获取排期列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (values: SearchFormData) => {
    let filtered = [...applications]

    if (values.caseNumber) {
      filtered = filtered.filter(app =>
        app.caseNumber.toLowerCase().includes(values.caseNumber!.toLowerCase())
      )
    }

    if (values.status) {
      filtered = filtered.filter(app => app.status === values.status)
    }

    if (values.dateRange && values.dateRange.length === 2) {
      const [start, end] = values.dateRange
      filtered = filtered.filter(app => {
        const appDate = dayjs(app.date)
        return appDate.isAfter(start.subtract(1, 'day')) && appDate.isBefore(end.add(1, 'day'))
      })
    }

    setFilteredApplications(filtered)
  }

  const handleReset = () => {
    searchForm.resetFields()
    setFilteredApplications(applications)
  }

  const handleViewDetail = async (record: ScheduleApplication) => {
    try {
      const [chainRes, recordsRes] = await Promise.all([
        axios.get(`/api/schedule-applications/${record.id}/approval-chain`),
        axios.get(`/api/schedule-applications/${record.id}/approval-records`),
      ])

      const mockSteps: ApprovalStep[] = [
        { order: 0, role: 'clerk', stepName: '书记员审核' },
        { order: 1, role: 'judge', stepName: '法官审批' },
        { order: 2, role: 'approver', stepName: '审批员最终确认' },
      ]

      setDetailData({
        application: record,
        steps: chainRes.data?.steps || mockSteps,
        records: recordsRes.data || record.approvalRecords,
      })
      setDetailVisible(true)
    } catch (error) {
      const mockSteps: ApprovalStep[] = [
        { order: 0, role: 'clerk', stepName: '书记员审核' },
        { order: 1, role: 'judge', stepName: '法官审批' },
        { order: 2, role: 'approver', stepName: '审批员最终确认' },
      ]
      setDetailData({
        application: record,
        steps: mockSteps,
        records: record.approvalRecords,
      })
      setDetailVisible(true)
    }
  }

  const handleCancel = (record: ScheduleApplication) => {
    if (record.status !== 'pending' && record.status !== 'approved') {
      message.warning('当前状态无法取消')
      return
    }
    setCancelApplication(record)
    setCancelReason('')
    setCancelModalVisible(true)
  }

  const confirmCancel = async () => {
    if (!cancelApplication) return
    try {
      await axios.post(`/api/schedule-applications/${cancelApplication.id}/cancel`, {
        reason: cancelReason,
      })
      message.success('取消成功')
      setCancelModalVisible(false)
      fetchApplications()
    } catch (error) {
      const updated = applications.map(app =>
        app.id === cancelApplication.id
          ? { ...app, status: 'cancelled' as ApplicationStatus, remarks: cancelReason ? `${app.remarks || ''}\n\n取消原因：${cancelReason}` : app.remarks }
          : app
      )
      setApplications(updated)
      setFilteredApplications(updated)
      message.success('取消成功')
      setCancelModalVisible(false)
    }
  }

  const getApprovalProgress = (app: ScheduleApplication) => {
    const totalSteps = 3
    const completedSteps = app.status === 'approved' ? totalSteps :
      app.status === 'rejected' ? app.currentStep :
      app.status === 'cancelled' ? 0 :
      app.currentStep
    return Math.round((completedSteps / totalSteps) * 100)
  }

  const columns = [
    {
      title: '案号',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 200,
      fixed: 'left' as const,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '案件名称',
      dataIndex: 'caseName',
      key: 'caseName',
      ellipsis: true,
      width: 250,
    },
    {
      title: '案件类型',
      dataIndex: 'caseType',
      key: 'caseType',
      width: 100,
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: '标的额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount?: number) => amount ? `¥${amount.toLocaleString()}` : '-',
    },
    {
      title: '调解室',
      key: 'room',
      width: 130,
      render: (_: unknown, record: ScheduleApplication) => {
        const roomMap: Record<string, string> = {
          'room-001': '调解室A101',
          'room-002': '调解室A102',
          'room-003': '调解室B201',
          'room-004': '调解室B202',
        }
        return roomMap[record.roomId] || record.roomId
      },
    },
    {
      title: '排期时间',
      key: 'scheduleTime',
      width: 200,
      render: (_: unknown, record: ScheduleApplication) => (
        <div>
          <Text>{dayjs(record.date).format('YYYY-MM-DD')}</Text>
          <Text type="secondary" className="block">
            {record.startTime} - {record.endTime}
          </Text>
        </div>
      ),
    },
    {
      title: '参与人',
      dataIndex: 'participants',
      key: 'participants',
      width: 180,
      render: (participants: string[]) => (
        <div className="flex flex-wrap gap-1">
          {participants.slice(0, 3).map((p, i) => (
            <Tag key={i}>{p}</Tag>
          ))}
          {participants.length > 3 && (
            <Tag>+{participants.length - 3}</Tag>
          )}
        </div>
      ),
    },
    {
      title: '审批进度',
      key: 'progress',
      width: 150,
      render: (_: unknown, record: ScheduleApplication) => {
        const progress = getApprovalProgress(record)
        const statusColor =
          record.status === 'approved' ? 'success' :
          record.status === 'rejected' ? 'exception' :
          record.status === 'cancelled' ? 'normal' :
          'active'
        return (
          <Progress
            percent={progress}
            size="small"
            status={statusColor}
            format={percent => `${percent}%`}
          />
        )
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ApplicationStatus) => <StatusTag status={status} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (date: Date) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      fixed: 'right' as const,
      render: (_: unknown, record: ScheduleApplication) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {(record.status === 'pending' || record.status === 'approved') && (
            <Popconfirm
              title="确定取消此排期？"
              description="取消后将释放调解室时段"
              onConfirm={() => handleCancel(record)}
              okText="确定"
              cancelText="取消"
            >
              <Button size="small" danger icon={<CloseOutlined />}>
                取消
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div className="p-6">
      <PageHeader
        title="我的排期"
        subtitle="查看和管理我发起的排期申请"
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchApplications}>
            刷新
          </Button>
        }
      />

      <Card className="mb-4">
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
          onReset={handleReset}
        >
          <Form.Item name="caseNumber" label="案号">
            <Input
              placeholder="请输入案号"
              allowClear
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
            />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="全部状态" allowClear style={{ width: 150 }}>
              <Option value="pending">待审批</Option>
              <Option value="approved">已通过</Option>
              <Option value="rejected">已驳回</Option>
              <Option value="cancelled">已取消</Option>
            </Select>
          </Form.Item>
          <Form.Item name="dateRange" label="排期日期">
            <RangePicker style={{ width: 260 }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                搜索
              </Button>
              <Button htmlType="reset">重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredApplications}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: total => `共 ${total} 条记录`,
          }}
          locale={{ emptyText: <Empty description="暂无排期申请" /> }}
          scroll={{ x: 1600 }}
        />
      </Card>

      <Drawer
        title="排期详情"
        placement="right"
        width={720}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        destroyOnClose
        extra={
          <Space>
            {detailData?.application && (detailData.application.status === 'pending' || detailData.application.status === 'approved') && (
              <Popconfirm
                title="确定取消此排期？"
                onConfirm={() => {
                  handleCancel(detailData.application)
                  setDetailVisible(false)
                }}
              >
                <Button danger icon={<CloseOutlined />}>
                  取消申请
                </Button>
              </Popconfirm>
            )}
            <Button onClick={() => setDetailVisible(false)}>关闭</Button>
          </Space>
        }
      >
        {detailData && (
          <div className="space-y-4">
            <Card size="small">
              <Title level={5} className="!mt-0 !mb-3 flex items-center gap-2">
                <FileTextOutlined />
                基本信息
              </Title>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="案号">
                  <Text strong>{detailData.application.caseNumber}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="案件名称">
                  {detailData.application.caseName}
                </Descriptions.Item>
                <Descriptions.Item label="案件类型">
                  <Tag color="blue">{detailData.application.caseType}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="标的额">
                  {detailData.application.amount ? `¥${detailData.application.amount.toLocaleString()}` : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <StatusTag status={detailData.application.status} />
                </Descriptions.Item>
                <Descriptions.Item label="申请时间">
                  {dayjs(detailData.application.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card size="small">
              <Title level={5} className="!mt-0 !mb-3 flex items-center gap-2">
                <CalendarOutlined />
                排期信息
              </Title>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="调解室">
                  {(() => {
                    const roomMap: Record<string, string> = {
                      'room-001': '调解室A101',
                      'room-002': '调解室A102',
                      'room-003': '调解室B201',
                      'room-004': '调解室B202',
                    }
                    return roomMap[detailData.application.roomId] || detailData.application.roomId
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label="排期日期">
                  {dayjs(detailData.application.date).format('YYYY-MM-DD')}
                </Descriptions.Item>
                <Descriptions.Item label="时间段">
                  <Space>
                    <ClockCircleOutlined />
                    {detailData.application.startTime} - {detailData.application.endTime}
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="申请人">
                  {detailData.application.applicantName} ({detailData.application.department})
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card size="small">
              <Title level={5} className="!mt-0 !mb-3 flex items-center gap-2">
                <TeamOutlined />
                参与人员
              </Title>
              <div className="flex flex-wrap gap-2">
                {detailData.application.participants.map((p, i) => (
                  <Tag key={i} color="blue">{p}</Tag>
                ))}
              </div>
              {detailData.application.remarks && (
                <>
                  <Divider className="!my-3" />
                  <div>
                    <Text type="secondary">备注：</Text>
                    <Text>{detailData.application.remarks}</Text>
                  </div>
                </>
              )}
            </Card>

            <Card size="small">
              <Title level={5} className="!mt-0 !mb-3 flex items-center gap-2">
                <ClockCircleOutlined />
                审批进度
              </Title>
              <ApprovalTimeline
                steps={detailData.steps}
                records={detailData.records}
                currentStep={detailData.application.currentStep}
                status={detailData.application.status}
              />
            </Card>
          </div>
        )}
      </Drawer>

      <Drawer
        title="取消排期申请"
        placement="right"
        width={480}
        open={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        destroyOnClose
      >
        {cancelApplication && (
          <div>
            <Alert
              message="取消排期后，调解室时段将被释放，其他申请人可以预约"
              type="warning"
              showIcon
              className="mb-4"
            />
            <Descriptions column={1} size="small" className="mb-4">
              <Descriptions.Item label="案号">{cancelApplication.caseNumber}</Descriptions.Item>
              <Descriptions.Item label="案件名称">{cancelApplication.caseName}</Descriptions.Item>
              <Descriptions.Item label="排期时间">
                {dayjs(cancelApplication.date).format('YYYY-MM-DD')} {cancelApplication.startTime} - {cancelApplication.endTime}
              </Descriptions.Item>
            </Descriptions>
            <div className="mb-4">
              <Text type="secondary" className="block mb-2">取消原因（选填）</Text>
              <Input.TextArea
                rows={4}
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                placeholder="请输入取消原因"
                maxLength={500}
                showCount
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setCancelModalVisible(false)}>返回</Button>
              <Button danger onClick={confirmCancel}>
                确认取消
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
