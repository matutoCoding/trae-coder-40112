import { prisma } from '../lib/prisma'
import type {
  AvailableSlot,
  CreateAvailableSlotInput,
  UpdateAvailableSlotInput,
  PaginationParams,
  PaginatedResult,
  SlotStatus,
} from '../types'

export const availableSlotService = {
  async findAll(
    params: PaginationParams & {
      roomId?: string
      startDate?: Date
      endDate?: Date
      status?: SlotStatus
    } = {},
  ): Promise<PaginatedResult<AvailableSlot>> {
    const { page = 1, pageSize = 20, roomId, startDate, endDate, status } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (roomId) where.roomId = roomId
    if (status) where.status = status
    if (startDate || endDate) {
      where.date = {} as Record<string, unknown>
      if (startDate) (where.date as Record<string, unknown>).gte = startDate
      if (endDate) (where.date as Record<string, unknown>).lte = endDate
    }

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

  async findById(id: string): Promise<AvailableSlot | null> {
    const slot = await prisma.availableSlot.findUnique({
      where: { id },
    })
    return slot as AvailableSlot | null
  },

  async create(input: CreateAvailableSlotInput): Promise<AvailableSlot> {
    const existingSlot = await prisma.availableSlot.findFirst({
      where: {
        roomId: input.roomId,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
      },
    })

    if (existingSlot) {
      throw new Error('Slot already exists for this room, date, and time')
    }

    const slot = await prisma.availableSlot.create({
      data: {
        roomId: input.roomId,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        status: input.status || 'available',
        generatedFrom: input.generatedFrom,
      },
    })
    return slot as AvailableSlot
  },

  async update(
    id: string,
    input: UpdateAvailableSlotInput,
  ): Promise<AvailableSlot> {
    const slot = await prisma.availableSlot.update({
      where: { id },
      data: input,
    })
    return slot as AvailableSlot
  },

  async delete(id: string): Promise<void> {
    const slot = await prisma.availableSlot.findUnique({
      where: { id },
      include: { application: true },
    })

    if (slot?.application) {
      throw new Error('Cannot delete slot with active application')
    }

    await prisma.availableSlot.delete({
      where: { id },
    })
  },

  async getAvailableSlots(
    roomId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<AvailableSlot[]> {
    const where: Record<string, unknown> = { status: 'available' }
    if (roomId) where.roomId = roomId
    if (startDate || endDate) {
      where.date = {} as Record<string, unknown>
      if (startDate) (where.date as Record<string, unknown>).gte = startDate
      if (endDate) (where.date as Record<string, unknown>).lte = endDate
    }

    const slots = await prisma.availableSlot.findMany({
      where,
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    })
    return slots as AvailableSlot[]
  },

  async getSlotsByRoomAndDate(
    roomId: string,
    date: Date,
  ): Promise<AvailableSlot[]> {
    const slots = await prisma.availableSlot.findMany({
      where: {
        roomId,
        date,
      },
      orderBy: { startTime: 'asc' },
    })
    return slots as AvailableSlot[]
  },

  async updateSlotStatus(id: string, status: SlotStatus): Promise<AvailableSlot> {
    const slot = await prisma.availableSlot.update({
      where: { id },
      data: { status },
    })
    return slot as AvailableSlot
  },

  async batchUpdateStatus(
    ids: string[],
    status: SlotStatus,
  ): Promise<number> {
    const result = await prisma.availableSlot.updateMany({
      where: { id: { in: ids } },
      data: { status },
    })
    return result.count
  },

  async deleteByDateRange(
    roomId: string,
    startDate: Date,
    endDate: Date,
    onlyAvailable = true,
  ): Promise<number> {
    const where: Record<string, unknown> = {
      roomId,
      date: { gte: startDate, lte: endDate },
    }
    if (onlyAvailable) {
      where.status = 'available'
    }

    const result = await prisma.availableSlot.deleteMany({ where })
    return result.count
  },

  async getCalendarData(
    startDate: Date,
    endDate: Date,
    roomId?: string,
  ): Promise<Array<AvailableSlot & { roomName: string; roomLocation: string }>> {
    const where: Record<string, unknown> = {
      date: { gte: startDate, lte: endDate },
    }
    if (roomId) where.roomId = roomId

    const slots = await prisma.availableSlot.findMany({
      where,
      include: {
        room: {
          select: { name: true, location: true },
        },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    })

    return slots.map((slot) => ({
      ...slot,
      roomName: slot.room.name,
      roomLocation: slot.room.location,
    })) as Array<AvailableSlot & { roomName: string; roomLocation: string }>
  },
}

export default availableSlotService
