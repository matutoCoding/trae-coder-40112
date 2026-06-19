import { prisma } from '../lib/prisma'
import { serializeArray, deserializeArray } from '../utils/serializer'
import type {
  MediationRoom,
  CreateMediationRoomInput,
  UpdateMediationRoomInput,
  PaginationParams,
  PaginatedResult,
  MediationRoomStatus,
} from '../types'

export const mediationRoomService = {
  async findAll(
    params: PaginationParams & { status?: MediationRoomStatus } = {},
  ): Promise<PaginatedResult<MediationRoom>> {
    const { page = 1, pageSize = 10, status } = params
    const skip = (page - 1) * pageSize

    const where = status ? { status } : {}

    const [data, total] = await Promise.all([
      prisma.mediationRoom.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.mediationRoom.count({ where }),
    ])

    return {
      data: data.map((room) => ({
        ...room,
        facilities: deserializeArray<string>(room.facilities),
      })) as MediationRoom[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<MediationRoom | null> {
    const room = await prisma.mediationRoom.findUnique({
      where: { id },
    })
    if (!room) return null
    return {
      ...room,
      facilities: deserializeArray<string>(room.facilities),
    } as MediationRoom
  },

  async create(input: CreateMediationRoomInput): Promise<MediationRoom> {
    const room = await prisma.mediationRoom.create({
      data: {
        name: input.name,
        location: input.location,
        capacity: input.capacity,
        facilities: serializeArray(input.facilities),
        status: input.status || 'active',
        description: input.description,
      },
    })
    return {
      ...room,
      facilities: deserializeArray<string>(room.facilities),
    } as MediationRoom
  },

  async update(
    id: string,
    input: UpdateMediationRoomInput,
  ): Promise<MediationRoom> {
    const data: Record<string, unknown> = {}
    if (input.name !== undefined) data.name = input.name
    if (input.location !== undefined) data.location = input.location
    if (input.capacity !== undefined) data.capacity = input.capacity
    if (input.facilities !== undefined) {
      data.facilities = serializeArray(input.facilities)
    }
    if (input.status !== undefined) data.status = input.status
    if (input.description !== undefined) data.description = input.description

    const room = await prisma.mediationRoom.update({
      where: { id },
      data,
    })
    return {
      ...room,
      facilities: deserializeArray<string>(room.facilities),
    } as MediationRoom
  },

  async delete(id: string): Promise<void> {
    await prisma.mediationRoom.delete({
      where: { id },
    })
  },

  async checkAvailability(
    roomId: string,
    date: Date,
    startTime: string,
    endTime: string,
    excludeApplicationId?: string,
  ): Promise<boolean> {
    const applications = await prisma.scheduleApplication.findMany({
      where: {
        roomId,
        date,
        status: { in: ['pending', 'approved'] },
        id: excludeApplicationId ? { not: excludeApplicationId } : undefined,
        OR: [
          {
            AND: [
              { startTime: { lte: startTime } },
              { endTime: { gt: startTime } },
            ],
          },
          {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gte: endTime } },
            ],
          },
          {
            AND: [
              { startTime: { gte: startTime } },
              { endTime: { lte: endTime } },
            ],
          },
        ],
      },
    })
    return applications.length === 0
  },

  async getAvailableRooms(
    date: Date,
    startTime: string,
    endTime: string,
  ): Promise<MediationRoom[]> {
    const rooms = await prisma.mediationRoom.findMany({
      where: { status: 'active' },
      include: {
        applications: {
          where: {
            date,
            status: { in: ['pending', 'approved'] },
            OR: [
              {
                AND: [
                  { startTime: { lte: startTime } },
                  { endTime: { gt: startTime } },
                ],
              },
              {
                AND: [
                  { startTime: { lt: endTime } },
                  { endTime: { gte: endTime } },
                ],
              },
              {
                AND: [
                  { startTime: { gte: startTime } },
                  { endTime: { lte: endTime } },
                ],
              },
            ],
          },
        },
      },
    })

    return rooms
      .filter((room) => room.applications.length === 0)
      .map((room) => ({
        id: room.id,
        name: room.name,
        location: room.location,
        capacity: room.capacity,
        facilities: deserializeArray<string>(room.facilities),
        status: room.status,
        description: room.description,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt,
      })) as MediationRoom[]
  },
}

export default mediationRoomService
