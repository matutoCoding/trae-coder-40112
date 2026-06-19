import { Timeline, Tag, Typography } from 'antd'
import { CheckOutlined, CloseOutlined, ClockCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { ApprovalRecord, ApprovalStep, ApplicationStatus } from '../../api/types'

const { Text, Paragraph } = Typography

interface ApprovalTimelineProps {
  steps: ApprovalStep[]
  records: ApprovalRecord[]
  currentStep: number
  status: ApplicationStatus
}

export default function ApprovalTimeline({ steps, records, currentStep, status }: ApprovalTimelineProps) {
  const getRecordForStep = (stepOrder: number) => {
    return records.find(r => r.stepOrder === stepOrder)
  }

  const getStepStatus = (stepOrder: number) => {
    const record = getRecordForStep(stepOrder)
    if (record) {
      return record.action === 'approve' ? 'approved' : 'rejected'
    }
    if (stepOrder < currentStep) {
      return 'approved'
    }
    if (stepOrder === currentStep && status === 'pending') {
      return 'pending'
    }
    return 'waiting'
  }

  const items = steps.map((step) => {
    const stepStatus = getStepStatus(step.order)
    const record = getRecordForStep(step.order)

    let color = 'gray'
    let icon = <ClockCircleOutlined />

    if (stepStatus === 'approved') {
      color = 'green'
      icon = <CheckOutlined />
    } else if (stepStatus === 'rejected') {
      color = 'red'
      icon = <CloseOutlined />
    } else if (stepStatus === 'pending') {
      color = 'blue'
    }

    return {
      color,
      dot: icon,
      children: (
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Text strong>{step.stepName}</Text>
            <Tag color="blue">{step.role}</Tag>
            {stepStatus === 'approved' && <Tag color="green">已通过</Tag>}
            {stepStatus === 'rejected' && <Tag color="red">已驳回</Tag>}
            {stepStatus === 'pending' && <Tag color="blue">审批中</Tag>}
            {stepStatus === 'waiting' && <Tag>待处理</Tag>}
          </div>
          {record && (
            <div>
              <Text type="secondary" className="block mb-1">
                {record.approverName} · {dayjs(record.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Text>
              {record.opinion && (
                <Paragraph type="secondary" className="mb-0">
                  意见：{record.opinion}
                </Paragraph>
              )}
            </div>
          )}
          {!record && stepStatus === 'waiting' && (
            <Text type="secondary">等待审批...</Text>
          )}
        </div>
      ),
    }
  })

  if (steps.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        暂无审批流程
      </div>
    )
  }

  return <Timeline mode="left" items={items} />
}
