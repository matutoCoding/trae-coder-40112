import { Tag } from 'antd'
import type { ApplicationStatus, SlotStatus, MediationRoomStatus } from '../../api/types'

interface StatusTagProps {
  status: ApplicationStatus | SlotStatus | MediationRoomStatus
}

const statusConfig: Record<string, { color: string; text: string }> = {
  draft: { color: 'default', text: '草稿' },
  pending: { color: 'processing', text: '待审批' },
  approved: { color: 'success', text: '已通过' },
  rejected: { color: 'error', text: '已驳回' },
  cancelled: { color: 'warning', text: '已取消' },
  available: { color: 'success', text: '可预约' },
  booked: { color: 'processing', text: '已预约' },
  unavailable: { color: 'error', text: '不可用' },
  active: { color: 'success', text: '启用' },
  inactive: { color: 'default', text: '停用' },
  maintenance: { color: 'warning', text: '维护中' },
}

export default function StatusTag({ status }: StatusTagProps) {
  const config = statusConfig[status] || { color: 'default', text: status }
  return <Tag color={config.color}>{config.text}</Tag>
}
