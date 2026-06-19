export type MediationRoomStatus = 'active' | 'inactive' | 'maintenance'

export interface MediationRoom {
  id: string
  name: string
  location: string
  capacity: number
  facilities: string[]
  status: MediationRoomStatus
  description?: string
  createdAt: string
  updatedAt: string
}

export interface CreateMediationRoomInput {
  name: string
  location: string
  capacity: number
  facilities: string[]
  status?: MediationRoomStatus
  description?: string
}

export interface UpdateMediationRoomInput {
  name?: string
  location?: string
  capacity?: number
  facilities?: string[]
  status?: MediationRoomStatus
  description?: string
}

export interface TimeSlot {
  startTime: string
  endTime: string
}

export interface WeeklySchedule {
  dayOfWeek: number
  timeSlots: TimeSlot[]
}

export interface CycleRule {
  id: string
  name: string
  roomId: string
  weeklySchedule: WeeklySchedule[]
  effectiveFrom: string
  effectiveTo?: string
  isActive: boolean
  createdAt: string
}

export interface CreateCycleRuleInput {
  name: string
  roomId: string
  weeklySchedule: WeeklySchedule[]
  effectiveFrom: string
  effectiveTo?: string
  isActive?: boolean
}

export interface UpdateCycleRuleInput {
  name?: string
  roomId?: string
  weeklySchedule?: WeeklySchedule[]
  effectiveFrom?: string
  effectiveTo?: string
  isActive?: boolean
}

export interface GenerateSlotsInput {
  startDate: string
  endDate: string
  overwrite?: boolean
}

export type SlotStatus = 'available' | 'booked' | 'pending' | 'unavailable'

export interface AvailableSlot {
  id: string
  roomId: string
  date: string
  startTime: string
  endTime: string
  status: SlotStatus
  generatedFrom?: string
  createdAt: string
}

export interface CreateAvailableSlotInput {
  roomId: string
  date: string
  startTime: string
  endTime: string
  status?: SlotStatus
  generatedFrom?: string
}

export interface UpdateAvailableSlotInput {
  status?: SlotStatus
  startTime?: string
  endTime?: string
}

export type ConditionField = 'caseType' | 'amount' | 'department'
export type ConditionOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in'

export interface RouteCondition {
  field: ConditionField
  operator: ConditionOperator
  value: string | number | string[]
}

export interface ApprovalStep {
  order: number
  role: string
  userId?: string
  stepName: string
}

export interface ApprovalBranch {
  id: string
  routeId: string
  name: string
  conditions: RouteCondition[]
  steps: ApprovalStep[]
  createdAt: string
}

export interface ApprovalRoute {
  id: string
  name: string
  description?: string
  conditions: RouteCondition[]
  branches: ApprovalBranch[]
  isDefault: boolean
  isActive: boolean
  createdAt: string
}

export interface CreateApprovalRouteInput {
  name: string
  description?: string
  conditions: RouteCondition[]
  branches: Omit<ApprovalBranch, 'id' | 'routeId' | 'createdAt'>[]
  isDefault?: boolean
  isActive?: boolean
}

export interface UpdateApprovalRouteInput {
  name?: string
  description?: string
  conditions?: RouteCondition[]
  branches?: Omit<ApprovalBranch, 'id' | 'routeId' | 'createdAt'>[]
  isDefault?: boolean
  isActive?: boolean
}

export type ApplicationStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled'
export type ApprovalAction = 'approve' | 'reject' | 'transfer'

export interface ApprovalRecord {
  id: string
  applicationId: string
  stepOrder: number
  stepName: string
  approverId: string
  approverName: string
  action: ApprovalAction
  opinion?: string
  createdAt: string
}

export interface ScheduleApplication {
  id: string
  caseNumber: string
  caseType: string
  caseName: string
  amount?: number
  applicantId: string
  applicantName: string
  department: string
  slotId: string
  roomId: string
  date: string
  startTime: string
  endTime: string
  participants: string[]
  remarks?: string
  status: ApplicationStatus
  currentStep: number
  approvalRouteId?: string
  approvalBranchId?: string
  approvalRecords: ApprovalRecord[]
  createdAt: string
  updatedAt: string
}

export interface CreateScheduleApplicationInput {
  caseNumber: string
  caseType: string
  caseName: string
  amount?: number
  applicantId: string
  applicantName: string
  department: string
  slotId: string
  participants: string[]
  remarks?: string
}

export interface ApprovalOperationInput {
  applicationId: string
  approverId: string
  approverName: string
  action: ApprovalAction
  opinion?: string
}

export interface CaseInfo {
  id: string
  caseNumber: string
  caseType: string
  caseName: string
  amount?: number
  plaintiff: string
  defendant: string
  judge?: string
  status: string
  createdAt: string
}

export interface SearchCaseInput {
  caseNumber?: string
  caseType?: string
  caseName?: string
  plaintiff?: string
  defendant?: string
  judge?: string
}

export type UserRole = 'admin' | 'mediation_admin' | 'judge' | 'clerk' | 'approver'

export interface User {
  id: string
  username: string
  name: string
  role: UserRole
  department?: string
  isActive: boolean
}

export interface LoginInput {
  username: string
  password: string
}

export interface LoginResult {
  user: User
  token: string
}

export interface RegisterInput {
  username: string
  password: string
  name: string
  role: UserRole
  department?: string
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface PaginationParams {
  page?: number
  pageSize?: number
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
