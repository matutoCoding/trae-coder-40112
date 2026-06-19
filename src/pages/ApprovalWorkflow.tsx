import { useState, useEffect } from 'react'
import {
  Tabs,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Tag,
  Typography,
  Card,
  Empty,
  message,
  Descriptions,
} from 'antd'
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  HistoryOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import PageHeader from '@/components/PageHeader'
import StatusTag from '@/components/StatusTag'
import ApprovalTimeline from '@/components/ApprovalTimeline'
import type {
  ScheduleApplication,
  ApprovalRecord,
  ApprovalStep,
  ApprovalOperationInput,
} from '../../api/types'
import axios from 'axios'

const { TextArea } = Input
const { Title, Text } = Typography

interface ApprovalDetail {
  application: ScheduleApplication
  steps: ApprovalStep[]
  records: ApprovalRecord[]
}

export default function ApprovalWorkflow() {
  const [pendingList, setPendingList] = useState<ScheduleApplication[]>([])
  const [myInitiatedList, setMyInitiatedList] = useState<ScheduleApplication[]>([])
  const [pendingLoading, setPendingLoading] = useState(false)
  const [initiatedLoading, setInitiatedLoading] = useState(false)
  const [approveModalVisible, setApproveModalVisible] = useState(false)
  const [rejectModalVisible, setRejectModalVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState<ScheduleApplication | null>(null)
  const [approvalDetail, setApprovalDetail] = useState<ApprovalDetail | null>(null)
  const [approvalLoading, setApprovalLoading] = useState(false)
  const [form] = Form.useForm()

  const currentUser = {
    id: 'user-001',
    name: '张三',
    role: 'approver',
  }

  const fetchPendingApprovals = async () => {
    setPendingLoading(true)
    try {
      const res = await axios.get('/api/schedule-applications/pending-approvals', {
        params: { role: currentUser.role },
      })
      setPendingList(res.data.data)
    } catch (error) {
      message.error('获取待审批列表失败')
    } finally {
      setPendingLoading(false)
    }
  }

  const fetchMyInitiated = async () => {
    setInitiatedLoading(true)
    try {
      const res = await axios.get('/api/schedule-applications/my-applications', {
        params: { applicantId: currentUser.id },
      })
      setMyInitiatedList(res.data.data)
    } catch (error) {
      message.error('获取我发起的列表失败')
    } finally {
      setInitiatedLoading(false)
    }
  }

  useEffect(() => {
    fetchPendingApprovals()
    fetchMyInitiated()
  }, [])

  const handleApprove = (record: ScheduleApplication) => {
    setSelectedApplication(record)
    form.resetFields()
    setApproveModalVisible(true)
  }

  const handleReject = (record: ScheduleApplication) => {
    setSelectedApplication(record)
    form.resetFields()
    setRejectModalVisible(true)
  }

  const handleViewDetail = async (record: ScheduleApplication) => {
    setSelectedApplication(record)
    try {
      const [chainRes, recordsRes] = await Promise.all([
        axios.get(`/api/schedule-applications/${record.id}/approval-chain`),
        axios.get(`/api/schedule-applications/${record.id}/approval-records`),
      ])
      setApprovalDetail({
        application: record,
        steps: chainRes.data.steps,
        records: recordsRes.data,
      })
      setDetailVisible(true)
    } catch (error) {
      message.error('获取审批详情失败')
    }
  }

  const submitApproval = async (action: 'approve' | 'reject') => {
    if (!selectedApplication) return
    setApprovalLoading(true)
    try {
      const values = await form.validateFields()
      const input: ApprovalOperationInput = {
        applicationId: selectedApplication.id,
        approverId: currentUser.id,
        approverName: currentUser.name,
        action,
        opinion: values.opinion,
      }
      await axios.post('/api/schedule-applications/process-approval', input)
      message.success(action === 'approve' ? '审批通过' : '审批驳回')
      setApproveModalVisible(false)
      setRejectModalVisible(false)
      fetchPendingApprovals()
      fetchMyInitiated()
    } catch (error) {
      message.error('操作失败')
    } finally {
      setApprovalLoading(false)
    }
  }

  const commonColumns = [
    {
      title: '案号',
      dataIndex: 'caseNumber',
      key: 'caseNumber',
      width: 180,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '案件名称',
      dataIndex: 'caseName',
      key: 'caseName',
      ellipsis: true,
    },
    {
      title: '案件类型',
      dataIndex: 'caseType',
      key: 'caseType',
      width: 120,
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
      title: '申请人',
      dataIndex: 'applicantName',
      key: 'applicantName',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusTag status={status as never} />,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: Date) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]

  const pendingColumns = [
    ...commonColumns,
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: ScheduleApplication) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button
            size="small"
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => handleApprove(record)}
          >
            通过
          </Button>
          <Button
            size="small"
            danger
            icon={<CloseOutlined />}
            onClick={() => handleReject(record)}
          >
            驳回
          </Button>
        </Space>
      ),
    },
  ]

  const initiatedColumns = [
    ...commonColumns,
    {
      title: '当前步骤',
      key: 'currentStep',
      width: 120,
      render: (_: unknown, record: ScheduleApplication) => (
        <Space>
          <ClockCircleOutlined />
          <span>第 {record.currentStep + 1} 步</span>
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: unknown, record: ScheduleApplication) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          详情
        </Button>
      ),
    },
  ]

  const tabItems = [
    {
      key: 'pending',
      label: (
        <span>
          <ClockCircleOutlined />
          我的待办
          {pendingList.length > 0 && <Tag color="red">{pendingList.length}</Tag>}
        </span>
      ),
      children: (
        <Card>
          <Table
            rowKey="id"
            columns={pendingColumns}
            dataSource={pendingList}
            loading={pendingLoading}
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="暂无待办事项" /> }}
            scroll={{ x: 1200 }}
          />
        </Card>
      ),
    },
    {
      key: 'initiated',
      label: (
        <span>
          <HistoryOutlined />
          我发起的
        </span>
      ),
      children: (
        <Card>
          <Table
            rowKey="id"
            columns={initiatedColumns}
            dataSource={myInitiatedList}
            loading={initiatedLoading}
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="暂无发起的申请" /> }}
            scroll={{ x: 1200 }}
          />
        </Card>
      ),
    },
  ]

  return (
    <div className="p-6">
      <PageHeader
        title="审批流程"
        subtitle="处理待办审批和查看我发起的申请"
      />

      <Tabs defaultActiveKey="pending" items={tabItems} />

      <Modal
        title="审批通过"
        open={approveModalVisible}
        onCancel={() => setApproveModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        {selectedApplication && (
          <div>
            <Descriptions column={1} size="small" className="mb-4">
              <Descriptions.Item label="案号">{selectedApplication.caseNumber}</Descriptions.Item>
              <Descriptions.Item label="案件名称">{selectedApplication.caseName}</Descriptions.Item>
              <Descriptions.Item label="排期时间">
                {dayjs(selectedApplication.date).format('YYYY-MM-DD')} {selectedApplication.startTime} - {selectedApplication.endTime}
              </Descriptions.Item>
            </Descriptions>
            <Form form={form} layout="vertical">
              <Form.Item name="opinion" label="审批意见">
                <TextArea rows={4} placeholder="请输入审批意见（选填）" />
              </Form.Item>
              <Form.Item className="!mb-0 text-right">
                <Space>
                  <Button onClick={() => setApproveModalVisible(false)}>取消</Button>
                  <Button
                    type="primary"
                    loading={approvalLoading}
                    onClick={() => submitApproval('approve')}
                  >
                    确认通过
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      <Modal
        title="审批驳回"
        open={rejectModalVisible}
        onCancel={() => setRejectModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        {selectedApplication && (
          <div>
            <Descriptions column={1} size="small" className="mb-4">
              <Descriptions.Item label="案号">{selectedApplication.caseNumber}</Descriptions.Item>
              <Descriptions.Item label="案件名称">{selectedApplication.caseName}</Descriptions.Item>
              <Descriptions.Item label="排期时间">
                {dayjs(selectedApplication.date).format('YYYY-MM-DD')} {selectedApplication.startTime} - {selectedApplication.endTime}
              </Descriptions.Item>
            </Descriptions>
            <Form form={form} layout="vertical">
              <Form.Item
                name="opinion"
                label="驳回原因"
                rules={[{ required: true, message: '请输入驳回原因' }]}
              >
                <TextArea rows={4} placeholder="请输入驳回原因（必填）" />
              </Form.Item>
              <Form.Item className="!mb-0 text-right">
                <Space>
                  <Button onClick={() => setRejectModalVisible(false)}>取消</Button>
                  <Button
                    danger
                    loading={approvalLoading}
                    onClick={() => submitApproval('reject')}
                  >
                    确认驳回
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      <Modal
        title="审批详情"
        open={detailVisible}
        width={900}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        destroyOnClose
      >
        {approvalDetail && selectedApplication && (
          <div>
            <Card size="small" className="mb-4">
              <Title level={5} className="!mt-0 !mb-3">
                申请信息
              </Title>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="案号">{selectedApplication.caseNumber}</Descriptions.Item>
                <Descriptions.Item label="案件名称">{selectedApplication.caseName}</Descriptions.Item>
                <Descriptions.Item label="案件类型">{selectedApplication.caseType}</Descriptions.Item>
                <Descriptions.Item label="标的额">
                  {selectedApplication.amount ? `¥${selectedApplication.amount.toLocaleString()}` : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="排期时间">
                  {dayjs(selectedApplication.date).format('YYYY-MM-DD')} {selectedApplication.startTime} - {selectedApplication.endTime}
                </Descriptions.Item>
                <Descriptions.Item label="申请人">
                  {selectedApplication.applicantName} ({selectedApplication.department})
                </Descriptions.Item>
                <Descriptions.Item label="参与人">
                  {selectedApplication.participants.join('、')}
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <StatusTag status={selectedApplication.status as never} />
                </Descriptions.Item>
                {selectedApplication.remarks && (
                  <Descriptions.Item label="备注" span={2}>
                    {selectedApplication.remarks}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Card>

            <Card size="small">
              <Title level={5} className="!mt-0 !mb-3">
                审批流程
              </Title>
              <ApprovalTimeline
                steps={approvalDetail.steps}
                records={approvalDetail.records}
                currentStep={selectedApplication.currentStep}
                status={selectedApplication.status}
              />
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}
