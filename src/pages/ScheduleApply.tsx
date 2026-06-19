import { useState } from 'react'
import {
  Steps,
  Form,
  Select,
  Input,
  InputNumber,
  Button,
  Space,
  Card,
  DatePicker,
  Table,
  Tag,
  Typography,
  Descriptions,
  message,
  Row,
  Col,
  Divider,
  List,
  Result,
  Alert,
} from 'antd'
import {
  SearchOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckOutlined,
  FileSearchOutlined,
  CalendarOutlined,
  TeamOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import PageHeader from '@/components/PageHeader'
import StatusTag from '@/components/StatusTag'
import ApprovalTimeline from '@/components/ApprovalTimeline'
import type {
  MediationRoom,
  AvailableSlot,
  CaseInfo,
  CreateScheduleApplicationInput,
  ApprovalRoute,
  ApprovalBranch,
  ApprovalStep,
  ApprovalRecord,
} from '../../api/types'
import axios from 'axios'

const { Option } = Select
const { TextArea } = Input
const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface Step1Data {
  roomId: string
  date: Dayjs
  slotId: string
}

interface Step2Data {
  caseId: string
  caseNumber: string
  caseType: string
  caseName: string
  amount?: number
  plaintiff: string
  defendant: string
}

interface Step3Data {
  participants: string[]
  remarks?: string
}

interface SubmitResult {
  application: {
    id: string
    caseNumber: string
    caseName: string
    status: string
    approvalRouteId?: string
    approvalBranchId?: string
  }
  matchedRoute?: ApprovalRoute
  matchedBranch?: ApprovalBranch
  steps: ApprovalStep[]
}

const mockRooms: MediationRoom[] = [
  { id: 'room-001', name: '调解室A101', location: '一楼A区', capacity: 10, facilities: ['投影仪', '白板', '视频会议'], status: 'active', createdAt: new Date(), updatedAt: new Date() },
  { id: 'room-002', name: '调解室A102', location: '一楼A区', capacity: 6, facilities: ['投影仪', '白板'], status: 'active', createdAt: new Date(), updatedAt: new Date() },
  { id: 'room-003', name: '调解室B201', location: '二楼B区', capacity: 15, facilities: ['投影仪', '白板', '视频会议', '录音设备'], status: 'active', createdAt: new Date(), updatedAt: new Date() },
  { id: 'room-004', name: '调解室B202', location: '二楼B区', capacity: 8, facilities: ['投影仪', '白板'], status: 'maintenance', createdAt: new Date(), updatedAt: new Date() },
]

const mockSlots: Record<string, AvailableSlot[]> = {
  'room-001': [
    { id: 'slot-001', roomId: 'room-001', date: new Date(), startTime: '09:00', endTime: '10:30', status: 'available', createdAt: new Date() },
    { id: 'slot-002', roomId: 'room-001', date: new Date(), startTime: '10:30', endTime: '12:00', status: 'available', createdAt: new Date() },
    { id: 'slot-003', roomId: 'room-001', date: new Date(), startTime: '14:00', endTime: '15:30', status: 'booked', createdAt: new Date() },
    { id: 'slot-004', roomId: 'room-001', date: new Date(), startTime: '15:30', endTime: '17:00', status: 'available', createdAt: new Date() },
  ],
  'room-002': [
    { id: 'slot-005', roomId: 'room-002', date: new Date(), startTime: '09:00', endTime: '10:30', status: 'available', createdAt: new Date() },
    { id: 'slot-006', roomId: 'room-002', date: new Date(), startTime: '14:00', endTime: '15:30', status: 'available', createdAt: new Date() },
  ],
  'room-003': [
    { id: 'slot-007', roomId: 'room-003', date: new Date(), startTime: '09:00', endTime: '12:00', status: 'available', createdAt: new Date() },
    { id: 'slot-008', roomId: 'room-003', date: new Date(), startTime: '14:00', endTime: '17:00', status: 'available', createdAt: new Date() },
  ],
}

const mockCases: CaseInfo[] = [
  { id: 'case-001', caseNumber: '民一初字第2024-001号', caseType: '民事', caseName: '张三诉李四合同纠纷案', amount: 50000, plaintiff: '张三', defendant: '李四', judge: '王法官', status: '审理中', createdAt: new Date() },
  { id: 'case-002', caseNumber: '民一初字第2024-002号', caseType: '劳动争议', caseName: '王五诉某公司劳动争议案', amount: 120000, plaintiff: '王五', defendant: '某科技有限公司', judge: '李法官', status: '审理中', createdAt: new Date() },
  { id: 'case-003', caseNumber: '民二初字第2024-001号', caseType: '商事', caseName: '甲公司诉乙公司买卖合同纠纷案', amount: 500000, plaintiff: '甲公司', defendant: '乙公司', judge: '张法官', status: '审理中', createdAt: new Date() },
  { id: 'case-004', caseNumber: '知民初字第2024-001号', caseType: '知识产权', caseName: '赵某诉某出版社著作权侵权案', amount: 80000, plaintiff: '赵某', defendant: '某出版社', judge: '刘法官', status: '审理中', createdAt: new Date() },
]

const currentUser = {
  id: 'user-001',
  name: '张三',
  department: '民事审判庭',
}

const participantsOptions = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十']

export default function ScheduleApply() {
  const [currentStep, setCurrentStep] = useState(0)
  const [form1] = Form.useForm<Step1Data>()
  const [form2] = Form.useForm<Step2Data>()
  const [form3] = Form.useForm<Step3Data>()
  const [rooms] = useState<MediationRoom[]>(mockRooms)
  const [slots, setSlots] = useState<AvailableSlot[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<CaseInfo[]>([])
  const [selectedCase, setSelectedCase] = useState<CaseInfo | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<MediationRoom | null>(null)
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [caseNumber, setCaseNumber] = useState('')

  const steps = [
    { title: '选择调解室和时段', icon: <CalendarOutlined /> },
    { title: '关联案件', icon: <FileSearchOutlined /> },
    { title: '填写申请信息', icon: <FileTextOutlined /> },
    { title: '完成', icon: <CheckOutlined /> },
  ]

  const handleRoomChange = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId)
    setSelectedRoom(room || null)
    setSlots(mockSlots[roomId] || [])
    form1.setFieldsValue({ slotId: undefined })
    setSelectedSlot(null)
  }

  const handleSlotSelect = (slot: AvailableSlot) => {
    if (slot.status !== 'available') {
      message.warning('该时段已被预约')
      return
    }
    setSelectedSlot(slot)
    form1.setFieldsValue({ slotId: slot.id })
  }

  const handleSearchCase = async () => {
    if (!caseNumber.trim()) {
      message.warning('请输入案号')
      return
    }
    setSearchLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      const results = mockCases.filter(c =>
        c.caseNumber.toLowerCase().includes(caseNumber.toLowerCase())
      )
      setSearchResults(results)
      if (results.length === 0) {
        message.info('未找到匹配的案件')
      }
    } catch (error) {
      message.error('搜索失败')
    } finally {
      setSearchLoading(false)
    }
  }

  const handleCaseSelect = (caseInfo: CaseInfo) => {
    setSelectedCase(caseInfo)
    form2.setFieldsValue({
      caseId: caseInfo.id,
      caseNumber: caseInfo.caseNumber,
      caseType: caseInfo.caseType,
      caseName: caseInfo.caseName,
      amount: caseInfo.amount,
      plaintiff: caseInfo.plaintiff,
      defendant: caseInfo.defendant,
    })
  }

  const handleNext = async () => {
    try {
      if (currentStep === 0) {
        await form1.validateFields()
        if (!selectedSlot) {
          message.warning('请选择时段')
          return
        }
      } else if (currentStep === 1) {
        await form2.validateFields()
        if (!selectedCase) {
          message.warning('请选择案件')
          return
        }
      } else if (currentStep === 2) {
        await form3.validateFields()
      }
      setCurrentStep(currentStep + 1)
    } catch (error) {
      // Validation failed
    }
  }

  const handlePrev = () => {
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const step1Data = form1.getFieldsValue()
      const step2Data = form2.getFieldsValue()
      const step3Data = form3.getFieldsValue()

      const input: CreateScheduleApplicationInput = {
        caseNumber: step2Data.caseNumber,
        caseType: step2Data.caseType,
        caseName: step2Data.caseName,
        amount: step2Data.amount,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        department: currentUser.department,
        slotId: step1Data.slotId,
        participants: step3Data.participants,
        remarks: step3Data.remarks,
      }

      await new Promise(resolve => setTimeout(resolve, 1000))

      const mockRoute: ApprovalRoute = {
        id: 'route-001',
        name: '常规审批流程',
        conditions: [],
        branches: [],
        isDefault: true,
        isActive: true,
        createdAt: new Date(),
      }

      const mockBranch: ApprovalBranch = {
        id: 'branch-001',
        routeId: 'route-001',
        name: '标准分支',
        conditions: [],
        steps: [
          { order: 0, role: 'clerk', stepName: '书记员审核' },
          { order: 1, role: 'judge', stepName: '法官审批' },
          { order: 2, role: 'approver', stepName: '审批员最终确认' },
        ],
        createdAt: new Date(),
      }

      setSubmitResult({
        application: {
          id: 'app-' + Date.now(),
          caseNumber: step2Data.caseNumber,
          caseName: step2Data.caseName,
          status: 'pending',
          approvalRouteId: mockRoute.id,
          approvalBranchId: mockBranch.id,
        },
        matchedRoute: mockRoute,
        matchedBranch: mockBranch,
        steps: mockBranch.steps,
      })
      setCurrentStep(3)
      message.success('申请提交成功')
    } catch (error) {
      message.error('提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    form1.resetFields()
    form2.resetFields()
    form3.resetFields()
    setCurrentStep(0)
    setSelectedCase(null)
    setSelectedSlot(null)
    setSelectedRoom(null)
    setSearchResults([])
    setCaseNumber('')
    setSubmitResult(null)
  }

  const renderStep1 = () => (
    <Card>
      <Form form={form1} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="roomId"
              label="选择调解室"
              rules={[{ required: true, message: '请选择调解室' }]}
            >
              <Select
                placeholder="请选择调解室"
                onChange={handleRoomChange}
                showSearch
                optionFilterProp="children"
              >
                {rooms.map(room => (
                  <Option key={room.id} value={room.id} disabled={room.status !== 'active'}>
                    <Space>
                      {room.name}
                      <StatusTag status={room.status} />
                      <Tag color="blue">容纳{room.capacity}人</Tag>
                    </Space>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="date"
              label="选择日期"
              rules={[{ required: true, message: '请选择日期' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                disabledDate={current => current.isBefore(dayjs().startOf('day'))}
                onChange={() => {}}
              />
            </Form.Item>
          </Col>
        </Row>

        {selectedRoom && (
          <>
            <Divider orientation="left">调解室信息</Divider>
            <Descriptions column={2} size="small" className="mb-4">
              <Descriptions.Item label="调解室名称">{selectedRoom.name}</Descriptions.Item>
              <Descriptions.Item label="位置">{selectedRoom.location}</Descriptions.Item>
              <Descriptions.Item label="容纳人数">{selectedRoom.capacity}人</Descriptions.Item>
              <Descriptions.Item label="设施">
                {selectedRoom.facilities.map((f, i) => (
                  <Tag key={i}>{f}</Tag>
                ))}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">可预约时段</Divider>
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 4, xl: 4 }}
              dataSource={slots}
              renderItem={slot => (
                <List.Item>
                  <Card
                    size="small"
                    hoverable={slot.status === 'available'}
                    onClick={() => handleSlotSelect(slot)}
                    className={selectedSlot?.id === slot.id ? 'border-2 border-blue-500' : ''}
                    style={{
                      borderColor: selectedSlot?.id === slot.id ? '#1890ff' : undefined,
                      cursor: slot.status === 'available' ? 'pointer' : 'not-allowed',
                      opacity: slot.status !== 'available' ? 0.5 : 1,
                    }}
                  >
                    <div className="text-center">
                      <Text strong className="block text-lg">
                        {slot.startTime} - {slot.endTime}
                      </Text>
                      <div className="mt-2">
                        <StatusTag status={slot.status} />
                      </div>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
          </>
        )}
      </Form>
    </Card>
  )

  const renderStep2 = () => (
    <Card>
      <Form form={form2} layout="vertical">
        <div className="flex gap-3 mb-4">
          <Input
            placeholder="请输入案号搜索"
            value={caseNumber}
            onChange={e => setCaseNumber(e.target.value)}
            onPressEnter={handleSearchCase}
            allowClear
            style={{ maxWidth: 400 }}
            prefix={<SearchOutlined />}
          />
          <Button type="primary" icon={<SearchOutlined />} loading={searchLoading} onClick={handleSearchCase}>
            搜索
          </Button>
        </div>

        {searchResults.length > 0 && (
          <>
            <Divider orientation="left">搜索结果（点击选择）</Divider>
            <Table
              rowKey="id"
              dataSource={searchResults}
              size="small"
              pagination={false}
              onRow={record => ({
                onClick: () => handleCaseSelect(record),
                style: {
                  cursor: 'pointer',
                  backgroundColor: selectedCase?.id === record.id ? '#e6f7ff' : undefined,
                },
              })}
              rowClassName={record => (selectedCase?.id === record.id ? 'bg-blue-50' : '')}
            >
              <Table.Column title="案号" dataIndex="caseNumber" key="caseNumber" render={text => <Text strong>{text}</Text>} />
              <Table.Column title="案件名称" dataIndex="caseName" key="caseName" />
              <Table.Column title="案件类型" dataIndex="caseType" key="caseType" width={120} render={text => <Tag color="blue">{text}</Tag>} />
              <Table.Column title="标的额" dataIndex="amount" key="amount" width={150} render={amount => amount ? `¥${amount.toLocaleString()}` : '-'} />
              <Table.Column title="原告" dataIndex="plaintiff" key="plaintiff" width={120} />
              <Table.Column title="被告" dataIndex="defendant" key="defendant" width={120} />
              <Table.Column title="承办法官" dataIndex="judge" key="judge" width={100} />
            </Table>
          </>
        )}

        {selectedCase && (
          <>
            <Divider orientation="left">已选案件信息</Divider>
            <Alert
              message="已选择案件"
              description={
                <Descriptions column={2} size="small" className="mt-2">
                  <Descriptions.Item label="案号">{selectedCase.caseNumber}</Descriptions.Item>
                  <Descriptions.Item label="案件名称">{selectedCase.caseName}</Descriptions.Item>
                  <Descriptions.Item label="案件类型">{selectedCase.caseType}</Descriptions.Item>
                  <Descriptions.Item label="标的额">
                    {selectedCase.amount ? `¥${selectedCase.amount.toLocaleString()}` : '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="原告">{selectedCase.plaintiff}</Descriptions.Item>
                  <Descriptions.Item label="被告">{selectedCase.defendant}</Descriptions.Item>
                </Descriptions>
              }
              type="success"
              showIcon
            />
            <Form.Item name="caseId" hidden><Input /></Form.Item>
            <Form.Item name="caseNumber" hidden><Input /></Form.Item>
            <Form.Item name="caseType" hidden><Input /></Form.Item>
            <Form.Item name="caseName" hidden><Input /></Form.Item>
            <Form.Item name="amount" hidden><InputNumber /></Form.Item>
            <Form.Item name="plaintiff" hidden><Input /></Form.Item>
            <Form.Item name="defendant" hidden><Input /></Form.Item>
          </>
        )}
      </Form>
    </Card>
  )

  const renderStep3 = () => (
    <Card>
      <Form form={form3} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="participants"
              label={
                <Space>
                  <TeamOutlined />
                  参与人
                </Space>
              }
              rules={[{ required: true, message: '请选择参与人' }]}
            >
              <Select
                mode="multiple"
                placeholder="请选择参与人"
                allowClear
                options={participantsOptions.map(p => ({ label: p, value: p }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="remarks"
          label={
            <Space>
              <FileTextOutlined />
              备注
            </Space>
          }
        >
          <TextArea rows={4} placeholder="请输入备注信息（选填）" maxLength={500} showCount />
        </Form.Item>

        <Divider orientation="left">申请信息预览</Divider>
        <Descriptions column={2} size="small">
          <Descriptions.Item label="调解室">{selectedRoom?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="排期时间">
            {selectedSlot ? `${dayjs(selectedSlot.date).format('YYYY-MM-DD')} ${selectedSlot.startTime} - ${selectedSlot.endTime}` : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="案号">{selectedCase?.caseNumber || '-'}</Descriptions.Item>
          <Descriptions.Item label="案件名称">{selectedCase?.caseName || '-'}</Descriptions.Item>
          <Descriptions.Item label="案件类型">{selectedCase?.caseType || '-'}</Descriptions.Item>
          <Descriptions.Item label="标的额">
            {selectedCase?.amount ? `¥${selectedCase.amount.toLocaleString()}` : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="申请人">{currentUser.name}</Descriptions.Item>
          <Descriptions.Item label="部门">{currentUser.department}</Descriptions.Item>
        </Descriptions>
      </Form>
    </Card>
  )

  const renderStep4 = () => (
    <Card>
      {submitResult && (
        <div>
          <Result
            status="success"
            title="申请提交成功"
            subTitle={`申请编号：${submitResult.application.id}`}
            extra={[
              <Button type="primary" onClick={handleReset}>
                继续申请
              </Button>,
            ]}
          />

          <Divider orientation="left">匹配的审批流程</Divider>

          {submitResult.matchedRoute ? (
            <div>
              <Alert
                message={`已匹配审批路由：${submitResult.matchedRoute.name}`}
                type="info"
                showIcon
                className="mb-4"
              />
              <Card size="small">
                <Title level={5} className="!mt-0 !mb-3">
                  审批流程
                </Title>
                <ApprovalTimeline
                  steps={submitResult.steps}
                  records={[] as ApprovalRecord[]}
                  currentStep={0}
                  status="pending"
                />
              </Card>
            </div>
          ) : (
            <Alert
              message="无需审批，申请已自动通过"
              type="success"
              showIcon
            />
          )}
        </div>
      )}
    </Card>
  )

  return (
    <div className="p-6">
      <PageHeader
        title="排期申请"
        subtitle="三步完成调解排期申请"
      />

      <Card className="mb-6">
        <Steps current={currentStep} items={steps} />
      </Card>

      {currentStep === 0 && renderStep1()}
      {currentStep === 1 && renderStep2()}
      {currentStep === 2 && renderStep3()}
      {currentStep === 3 && renderStep4()}

      {currentStep < 3 && (
        <div className="flex justify-end mt-6">
          <Space>
            {currentStep > 0 && (
              <Button icon={<ArrowLeftOutlined />} onClick={handlePrev}>
                上一步
              </Button>
            )}
            {currentStep < 2 && (
              <Button type="primary" icon={<ArrowRightOutlined />} onClick={handleNext}>
                下一步
              </Button>
            )}
            {currentStep === 2 && (
              <Button type="primary" icon={<CheckOutlined />} onClick={handleSubmit} loading={submitting}>
                提交申请
              </Button>
            )}
          </Space>
        </div>
      )}
    </div>
  )
}
