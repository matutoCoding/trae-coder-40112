import { prisma } from '../lib/prisma'
import { approvalRouteService } from './approvalRouteService'
import { availableSlotService } from './availableSlotService'
import { mediationRoomService } from './mediationRoomService'
import { serializeArray, deserializeArray, deserializeJson } from '../utils/serializer'
import type {
  ScheduleApplication,
  CreateScheduleApplicationInput,
  ApprovalOperationInput,
  PaginationParams,
  PaginatedResult,
  ApplicationStatus,
  ApprovalRecord,
  ApprovalStep,
} from '../types'

function parseDecimal(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined
  return Number(value)
}

interface StepsData {
  steps: ApprovalStep[]
}

function parseSteps(data: string | null | undefined): ApprovalStep[] {
  const parsed = deserializeJson<StepsData>(data)
  return parsed?.steps || []
}

export const scheduleApplicationService = {
  async findAll(
    params: PaginationParams & {
      applicantId?: string
      status?: ApplicationStatus
      roomId?: string
      startDate?: Date
      endDate?: Date
      caseNumber?: string
    } = {},
  ): Promise<PaginatedResult<ScheduleApplication>> {
    const { page = 1, pageSize = 10, applicantId, status, roomId, startDate, endDate, caseNumber } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (applicantId) where.applicantId = applicantId
    if (status) where.status = status
    if (roomId) where.roomId = roomId
    if (caseNumber) where.caseNumber = { contains: caseNumber }
    if (startDate || endDate) {
      where.date = {} as Record<string, unknown>
      if (startDate) (where.date as Record<string, unknown>).gte = startDate
      if (endDate) (where.date as Record<string, unknown>).lte = endDate
    }

    const [data, total] = await Promise.all([
      prisma.scheduleApplication.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ createdAt: 'desc' }],
        include: {
          approvalRecords: {
            orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
          },
        },
      }),
      prisma.scheduleApplication.count({ where }),
    ])

    return {
      data: data.map((app) => ({
        ...app,
        amount: parseDecimal(app.amount),
        participants: deserializeArray<string>(app.participants),
      })) as ScheduleApplication[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<ScheduleApplication | null> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id },
      include: {
        approvalRecords: {
          orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
        },
        room: true,
        slot: true,
      },
    })
    if (!application) return null
    return {
      ...application,
      amount: parseDecimal(application.amount),
      participants: deserializeArray<string>(application.participants),
    } as ScheduleApplication
  },

  async create(input: CreateScheduleApplicationInput): Promise<ScheduleApplication> {
    const slot = await availableSlotService.findById(input.slotId)
    if (!slot) {
      throw new Error('Available slot not found')
    }

    if (slot.status !== 'available') {
      throw new Error('Slot is not available')
    }

    const isAvailable = await mediationRoomService.checkAvailability(
      slot.roomId,
      slot.date,
      slot.startTime,
      slot.endTime,
    )

    if (!isAvailable) {
      throw new Error('Room is not available for this time slot')
    }

    const matchResult = await approvalRouteService.matchRoute({
      caseType: input.caseType,
      amount: input.amount,
      department: input.department,
    })

    let approvalRouteId: string | undefined
    let approvalBranchId: string | undefined
    let currentStep = 0
    let status: ApplicationStatus = 'pending'

    if (matchResult) {
      approvalRouteId = matchResult.route.id
      approvalBranchId = matchResult.branch.id
      const steps = matchResult.branch.steps.sort((a, b) => a.order - b.order)
      if (steps.length === 0) {
        status = 'approved'
      }
    } else {
      status = 'approved'
    }

    const application = await prisma.$transaction(async (tx) => {
      await tx.availableSlot.update({
        where: { id: input.slotId },
        data: { status: 'pending' },
      })

      const app = await tx.scheduleApplication.create({
        data: {
          caseNumber: input.caseNumber,
          caseType: input.caseType,
          caseName: input.caseName,
          amount: input.amount,
          applicantId: input.applicantId,
          applicantName: input.applicantName,
          department: input.department,
          slotId: input.slotId,
          roomId: slot.roomId,
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
          participants: serializeArray(input.participants),
          remarks: input.remarks,
          status,
          currentStep,
          approvalRouteId,
          approvalBranchId,
        },
        include: {
          approvalRecords: true,
        },
      })

      return app
    })

    return {
      ...application,
      amount: parseDecimal(application.amount),
      participants: deserializeArray<string>(application.participants),
    } as ScheduleApplication
  },

  async processApproval(
    input: ApprovalOperationInput,
  ): Promise<ScheduleApplication> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id: input.applicationId },
      include: {
        approvalRecords: true,
        slot: true,
      },
    })

    if (!application) {
      throw new Error('Application not found')
    }

    if (application.status !== 'pending') {
      throw new Error('Application is not pending approval')
    }

    if (!application.approvalRouteId || !application.approvalBranchId) {
      throw new Error('Approval route not configured')
    }

    const approvalChain = await approvalRouteService.getApprovalChain(
      application.approvalRouteId,
      application.approvalBranchId,
    )

    if (!approvalChain || approvalChain.length === 0) {
      throw new Error('Approval chain not found')
    }

    const currentStepInfo = approvalChain.find(
      (s) => s.order === application.currentStep,
    )

    if (!currentStepInfo) {
      throw new Error('Invalid current approval step')
    }

    const existingRecord = application.approvalRecords.find(
      (r) => r.stepOrder === application.currentStep,
    )

    if (existingRecord) {
      throw new Error('This step has already been processed')
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.approvalRecord.create({
        data: {
          applicationId: input.applicationId,
          stepOrder: application.currentStep,
          stepName: currentStepInfo.stepName,
          approverId: input.approverId,
          approverName: input.approverName,
          action: input.action,
          opinion: input.opinion,
        },
      })

      let newStatus: ApplicationStatus = application.status as ApplicationStatus
      let newCurrentStep = application.currentStep
      let slotStatus = application.slot?.status

      if (input.action === 'reject') {
        newStatus = 'rejected'
        newCurrentStep = application.currentStep
        slotStatus = 'available'
      } else if (input.action === 'approve') {
        const nextStep = approvalChain.find(
          (s) => s.order === application.currentStep + 1,
        )

        if (nextStep) {
          newCurrentStep = application.currentStep + 1
          newStatus = 'pending'
        } else {
          newStatus = 'approved'
          newCurrentStep = approvalChain.length
          slotStatus = 'booked'
        }
      }

      await tx.scheduleApplication.update({
        where: { id: input.applicationId },
        data: {
          status: newStatus,
          currentStep: newCurrentStep,
        },
      })

      if (slotStatus && application.slotId) {
        await tx.availableSlot.update({
          where: { id: application.slotId },
          data: { status: slotStatus },
        })
      }

      const updatedApp = await tx.scheduleApplication.findUnique({
        where: { id: input.applicationId },
        include: {
          approvalRecords: {
            orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
          },
        },
      })

      return updatedApp
    })

    if (!result) {
      throw new Error('Failed to process approval')
    }

    return {
      ...result,
      amount: parseDecimal(result.amount),
      participants: deserializeArray<string>(result.participants),
    } as ScheduleApplication
  },

  async cancel(id: string, reason?: string): Promise<ScheduleApplication> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id },
      include: { slot: true },
    })

    if (!application) {
      throw new Error('Application not found')
    }

    if (application.status === 'cancelled') {
      throw new Error('Application is already cancelled')
    }

    const result = await prisma.$transaction(async (tx) => {
      if (application.slotId && (application.status === 'pending' || application.status === 'approved')) {
        await tx.availableSlot.update({
          where: { id: application.slotId },
          data: { status: 'available' },
        })
      }

      return tx.scheduleApplication.update({
        where: { id },
        data: {
          status: 'cancelled',
          remarks: reason
            ? application.remarks
              ? `${application.remarks}\n\n取消原因：${reason}`
              : `取消原因：${reason}`
            : application.remarks,
        },
        include: {
          approvalRecords: {
            orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
          },
        },
      })
    })

    return {
      ...result,
      amount: parseDecimal(result.amount),
      participants: deserializeArray<string>(result.participants),
    } as ScheduleApplication
  },

  async getApprovalChain(
    applicationId: string,
  ): Promise<{ steps: ApprovalStep[]; currentStep: number; status: ApplicationStatus } | null> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id: applicationId },
    })

    if (!application) return null

    if (!application.approvalRouteId || !application.approvalBranchId) {
      return {
        steps: [],
        currentStep: application.currentStep,
        status: application.status as ApplicationStatus,
      }
    }

    const steps = await approvalRouteService.getApprovalChain(
      application.approvalRouteId,
      application.approvalBranchId,
    )

    return {
      steps: steps || [],
      currentStep: application.currentStep,
      status: application.status as ApplicationStatus,
    }
  },

  async getApprovalRecords(applicationId: string): Promise<ApprovalRecord[]> {
    const records = await prisma.approvalRecord.findMany({
      where: { applicationId },
      orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
    })
    return records as ApprovalRecord[]
  },

  async getMyApplications(
    applicantId: string,
    params: PaginationParams & { status?: ApplicationStatus } = {},
  ): Promise<PaginatedResult<ScheduleApplication>> {
    return this.findAll({ ...params, applicantId })
  },

  async getPendingApprovals(
    approverRole: string,
    params: PaginationParams = {},
  ): Promise<PaginatedResult<ScheduleApplication>> {
    const { page = 1, pageSize = 10 } = params
    const skip = (page - 1) * pageSize

    const branches = await prisma.approvalBranch.findMany({
      where: {
        route: { isActive: true },
      },
      include: { route: true },
    })

    const relevantBranchIds: string[] = []
    const stepOrdersByBranch: Record<string, number[]> = {}

    for (const branch of branches) {
      const steps = parseSteps(branch.steps)
      const relevantSteps = steps.filter((s) => s.role === approverRole)
      if (relevantSteps.length > 0) {
        relevantBranchIds.push(branch.id)
        stepOrdersByBranch[branch.id] = relevantSteps.map((s) => s.order)
      }
    }

    if (relevantBranchIds.length === 0) {
      return { data: [], total: 0, page, pageSize }
    }

    const applications = await prisma.scheduleApplication.findMany({
      where: {
        status: 'pending',
        approvalBranchId: { in: relevantBranchIds },
      },
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        approvalRecords: {
          orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    })

    const filteredApplications = applications.filter((app) => {
      const relevantSteps = stepOrdersByBranch[app.approvalBranchId || ''] || []
      if (!relevantSteps.includes(app.currentStep)) return false

      const existingRecord = app.approvalRecords.find(
        (r) => r.stepOrder === app.currentStep,
      )
      return !existingRecord
    })

    const total = await prisma.scheduleApplication.count({
      where: {
        status: 'pending',
        approvalBranchId: { in: relevantBranchIds },
      },
    })

    return {
      data: filteredApplications.map((app) => ({
        ...app,
        amount: parseDecimal(app.amount),
        participants: deserializeArray<string>(app.participants),
      })) as ScheduleApplication[],
      total,
      page,
      pageSize,
    }
  },

  async update(
    id: string,
    updates: Partial<CreateScheduleApplicationInput>,
  ): Promise<ScheduleApplication> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id },
    })

    if (!application) {
      throw new Error('Application not found')
    }

    if (application.status !== 'draft' && application.status !== 'pending') {
      throw new Error('Cannot update application in current status')
    }

    const data: Record<string, unknown> = {}
    if (updates.caseNumber !== undefined) data.caseNumber = updates.caseNumber
    if (updates.caseType !== undefined) data.caseType = updates.caseType
    if (updates.caseName !== undefined) data.caseName = updates.caseName
    if (updates.amount !== undefined) data.amount = updates.amount
    if (updates.participants !== undefined) data.participants = serializeArray(updates.participants)
    if (updates.remarks !== undefined) data.remarks = updates.remarks

    if (updates.slotId && updates.slotId !== application.slotId) {
      const slot = await availableSlotService.findById(updates.slotId)
      if (!slot) {
        throw new Error('Available slot not found')
      }

      if (slot.status !== 'available') {
        throw new Error('Slot is not available')
      }

      data.slotId = updates.slotId
      data.roomId = slot.roomId
      data.date = slot.date
      data.startTime = slot.startTime
      data.endTime = slot.endTime
    }

    const updated = await prisma.scheduleApplication.update({
      where: { id },
      data,
      include: {
        approvalRecords: {
          orderBy: [{ stepOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    })

    return {
      ...updated,
      amount: parseDecimal(updated.amount),
      participants: deserializeArray<string>(updated.participants),
    } as ScheduleApplication
  },

  async delete(id: string): Promise<void> {
    const application = await prisma.scheduleApplication.findUnique({
      where: { id },
    })

    if (!application) {
      throw new Error('Application not found')
    }

    if (application.status === 'approved' || application.status === 'pending') {
      throw new Error('Cannot delete application in current status')
    }

    await prisma.approvalRecord.deleteMany({
      where: { applicationId: id },
    })

    await prisma.scheduleApplication.delete({
      where: { id },
    })
  },
}

export default scheduleApplicationService
