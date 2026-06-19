import { prisma } from '../lib/prisma'
import { serializeJson, deserializeJson } from '../utils/serializer'
import type {
  CycleRule,
  CreateCycleRuleInput,
  UpdateCycleRuleInput,
  GenerateSlotsInput,
  PaginationParams,
  PaginatedResult,
  WeeklySchedule,
  AvailableSlot,
} from '../types'

interface WeeklyScheduleData {
  schedule: WeeklySchedule[]
}

function parseWeeklySchedule(data: string | null | undefined): WeeklySchedule[] {
  const parsed = deserializeJson<WeeklyScheduleData>(data)
  return parsed?.schedule || []
}

export const cycleRuleService = {
  async findAll(
    params: PaginationParams & { roomId?: string; isActive?: boolean } = {},
  ): Promise<PaginatedResult<CycleRule>> {
    const { page = 1, pageSize = 10, roomId, isActive } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (roomId) where.roomId = roomId
    if (isActive !== undefined) where.isActive = isActive

    const [data, total] = await Promise.all([
      prisma.cycleRule.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.cycleRule.count({ where }),
    ])

    return {
      data: data.map((rule) => ({
        ...rule,
        weeklySchedule: parseWeeklySchedule(rule.weeklySchedule),
      })) as CycleRule[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<CycleRule | null> {
    const rule = await prisma.cycleRule.findUnique({
      where: { id },
    })
    if (!rule) return null
    return {
      ...rule,
      weeklySchedule: parseWeeklySchedule(rule.weeklySchedule),
    } as CycleRule
  },

  async create(input: CreateCycleRuleInput): Promise<CycleRule> {
    const rule = await prisma.cycleRule.create({
      data: {
        name: input.name,
        roomId: input.roomId,
        weeklySchedule: serializeJson({ schedule: input.weeklySchedule }),
        effectiveFrom: input.effectiveFrom,
        effectiveTo: input.effectiveTo,
        isActive: input.isActive ?? true,
      },
    })
    return {
      ...rule,
      weeklySchedule: parseWeeklySchedule(rule.weeklySchedule),
    } as CycleRule
  },

  async update(
    id: string,
    input: UpdateCycleRuleInput,
  ): Promise<CycleRule> {
    const data: Record<string, unknown> = {}
    if (input.name !== undefined) data.name = input.name
    if (input.roomId !== undefined) data.roomId = input.roomId
    if (input.weeklySchedule !== undefined) {
      data.weeklySchedule = serializeJson({ schedule: input.weeklySchedule })
    }
    if (input.effectiveFrom !== undefined) data.effectiveFrom = input.effectiveFrom
    if (input.effectiveTo !== undefined) data.effectiveTo = input.effectiveTo
    if (input.isActive !== undefined) data.isActive = input.isActive

    const rule = await prisma.cycleRule.update({
      where: { id },
      data,
    })
    return {
      ...rule,
      weeklySchedule: parseWeeklySchedule(rule.weeklySchedule),
    } as CycleRule
  },

  async delete(id: string): Promise<void> {
    await prisma.cycleRule.delete({
      where: { id },
    })
  },

  async generateSlots(
    ruleId: string,
    input: GenerateSlotsInput,
  ): Promise<{ generated: number; skipped: number }> {
    const rule = await this.findById(ruleId)
    if (!rule) {
      throw new Error('Cycle rule not found')
    }

    if (!rule.isActive) {
      throw new Error('Cycle rule is not active')
    }

    const { startDate, endDate, overwrite = false } = input
    const effectiveFrom = rule.effectiveFrom
    const effectiveTo = rule.effectiveTo

    const actualStart = new Date(Math.max(startDate.getTime(), effectiveFrom.getTime()))
    const actualEnd = effectiveTo
      ? new Date(Math.min(endDate.getTime(), effectiveTo.getTime()))
      : endDate

    if (actualStart > actualEnd) {
      return { generated: 0, skipped: 0 }
    }

    const weeklySchedule = rule.weeklySchedule
    const slotsToCreate: Array<{
      roomId: string
      date: Date
      startTime: string
      endTime: string
      generatedFrom: string
    }> = []

    const currentDate = new Date(actualStart)
    while (currentDate <= actualEnd) {
      const dayOfWeek = currentDate.getDay()
      const daySchedule = weeklySchedule.find((s) => s.dayOfWeek === dayOfWeek)

      if (daySchedule) {
        for (const timeSlot of daySchedule.timeSlots) {
          slotsToCreate.push({
            roomId: rule.roomId,
            date: new Date(currentDate),
            startTime: timeSlot.startTime,
            endTime: timeSlot.endTime,
            generatedFrom: rule.id,
          })
        }
      }

      currentDate.setDate(currentDate.getDate() + 1)
    }

    let generatedCount = 0
    let skippedCount = 0

    for (const slotData of slotsToCreate) {
      const existingSlot = await prisma.availableSlot.findFirst({
        where: {
          roomId: slotData.roomId,
          date: slotData.date,
          startTime: slotData.startTime,
          endTime: slotData.endTime,
        },
      })

      if (existingSlot) {
        if (overwrite) {
          if (existingSlot.status === 'available' || existingSlot.status === 'unavailable') {
            await prisma.availableSlot.update({
              where: { id: existingSlot.id },
              data: {
                status: 'available',
                generatedFrom: rule.id,
              },
            })
            generatedCount++
          } else {
            skippedCount++
          }
        } else {
          skippedCount++
        }
      } else {
        await prisma.availableSlot.create({
          data: slotData,
        })
        generatedCount++
      }
    }

    return { generated: generatedCount, skipped: skippedCount }
  },

  async generateSlotsForActiveRules(
    input: GenerateSlotsInput,
  ): Promise<Array<{ ruleId: string; ruleName: string; generated: number; skipped: number }>> {
    const activeRules = await prisma.cycleRule.findMany({
      where: { isActive: true },
    })

    const results: Array<{
      ruleId: string
      ruleName: string
      generated: number
      skipped: number
    }> = []

    for (const rule of activeRules) {
      try {
        const result = await this.generateSlots(rule.id, input)
        results.push({
          ruleId: rule.id,
          ruleName: rule.name,
          ...result,
        })
      } catch (error) {
        results.push({
          ruleId: rule.id,
          ruleName: rule.name,
          generated: 0,
          skipped: 0,
        })
      }
    }

    return results
  },

  async getGeneratedSlots(
    ruleId: string,
    params: PaginationParams & { startDate?: Date; endDate?: Date } = {},
  ): Promise<PaginatedResult<AvailableSlot>> {
    const { page = 1, pageSize = 20, startDate, endDate } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = { generatedFrom: ruleId }
    if (startDate) where.date = { ...(where.date as object), gte: startDate }
    if (endDate) where.date = { ...(where.date as object), lte: endDate }

    const [data, total] = await Promise.all([
      prisma.availableSlot.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      }),
      prisma.availableSlot.count({ where }),
    ])

    return {
      data: data as AvailableSlot[],
      total,
      page,
      pageSize,
    }
  },
}

export default cycleRuleService
