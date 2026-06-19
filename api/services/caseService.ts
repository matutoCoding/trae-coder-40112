import { prisma } from '../lib/prisma'
import type {
  CaseInfo,
  SearchCaseInput,
  PaginationParams,
  PaginatedResult,
} from '../types'

function parseDecimal(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined
  return Number(value)
}

export const caseService = {
  async findAll(
    params: PaginationParams & { status?: string } = {},
  ): Promise<PaginatedResult<CaseInfo>> {
    const { page = 1, pageSize = 10, status } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (status) where.status = status

    const [data, total] = await Promise.all([
      prisma.caseInfo.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.caseInfo.count({ where }),
    ])

    return {
      data: data.map((c) => ({
        ...c,
        amount: parseDecimal(c.amount),
      })) as CaseInfo[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<CaseInfo | null> {
    const caseInfo = await prisma.caseInfo.findUnique({
      where: { id },
    })
    if (!caseInfo) return null
    return {
      ...caseInfo,
      amount: parseDecimal(caseInfo.amount),
    } as CaseInfo
  },

  async findByCaseNumber(caseNumber: string): Promise<CaseInfo | null> {
    const caseInfo = await prisma.caseInfo.findUnique({
      where: { caseNumber },
    })
    if (!caseInfo) return null
    return {
      ...caseInfo,
      amount: parseDecimal(caseInfo.amount),
    } as CaseInfo
  },

  async create(
    input: Omit<CaseInfo, 'id' | 'createdAt'>,
  ): Promise<CaseInfo> {
    const existing = await prisma.caseInfo.findUnique({
      where: { caseNumber: input.caseNumber },
    })
    if (existing) {
      throw new Error('Case number already exists')
    }

    const caseInfo = await prisma.caseInfo.create({
      data: input,
    })
    return {
      ...caseInfo,
      amount: parseDecimal(caseInfo.amount),
    } as CaseInfo
  },

  async update(
    id: string,
    input: Partial<Omit<CaseInfo, 'id' | 'createdAt' | 'caseNumber'>>,
  ): Promise<CaseInfo> {
    const caseInfo = await prisma.caseInfo.update({
      where: { id },
      data: input,
    })
    return {
      ...caseInfo,
      amount: parseDecimal(caseInfo.amount),
    } as CaseInfo
  },

  async delete(id: string): Promise<void> {
    await prisma.caseInfo.delete({
      where: { id },
    })
  },

  async search(
    input: SearchCaseInput,
    params: PaginationParams = {},
  ): Promise<PaginatedResult<CaseInfo>> {
    const { page = 1, pageSize = 10 } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}

    if (input.caseNumber) {
      where.caseNumber = { contains: input.caseNumber }
    }
    if (input.caseType) {
      where.caseType = input.caseType
    }
    if (input.caseName) {
      where.caseName = { contains: input.caseName }
    }
    if (input.plaintiff) {
      where.plaintiff = { contains: input.plaintiff }
    }
    if (input.defendant) {
      where.defendant = { contains: input.defendant }
    }
    if (input.judge) {
      where.judge = { contains: input.judge }
    }

    const [data, total] = await Promise.all([
      prisma.caseInfo.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.caseInfo.count({ where }),
    ])

    return {
      data: data.map((c) => ({
        ...c,
        amount: parseDecimal(c.amount),
      })) as CaseInfo[],
      total,
      page,
      pageSize,
    }
  },

  async getApplicationsByCaseNumber(
    caseNumber: string,
    params: PaginationParams = {},
  ): Promise<PaginatedResult<CaseInfo & { applicationCount: number }>> {
    const { page = 1, pageSize = 10 } = params
    const skip = (page - 1) * pageSize

    const cases = await prisma.caseInfo.findMany({
      where: { caseNumber: { contains: caseNumber } },
      skip,
      take: pageSize,
      include: {
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const total = await prisma.caseInfo.count({
      where: { caseNumber: { contains: caseNumber } },
    })

    return {
      data: cases.map((c) => ({
        ...c,
        amount: parseDecimal(c.amount),
        applicationCount: c._count.applications,
      })) as Array<CaseInfo & { applicationCount: number }>,
      total,
      page,
      pageSize,
    }
  },

  async getCaseStatistics(): Promise<{
    total: number
    byType: Record<string, number>
    byStatus: Record<string, number>
  }> {
    const [total, byType, byStatus] = await Promise.all([
      prisma.caseInfo.count(),
      prisma.caseInfo.groupBy({
        by: ['caseType'],
        _count: { caseType: true },
      }),
      prisma.caseInfo.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ])

    const typeStats: Record<string, number> = {}
    for (const item of byType) {
      typeStats[item.caseType] = item._count.caseType
    }

    const statusStats: Record<string, number> = {}
    for (const item of byStatus) {
      statusStats[item.status] = item._count.status
    }

    return {
      total,
      byType: typeStats,
      byStatus: statusStats,
    }
  },

  async batchCreate(
    cases: Array<Omit<CaseInfo, 'id' | 'createdAt'>>,
  ): Promise<number> {
    let createdCount = 0

    for (const caseData of cases) {
      try {
        const existing = await prisma.caseInfo.findUnique({
          where: { caseNumber: caseData.caseNumber },
        })
        if (!existing) {
          await prisma.caseInfo.create({
            data: caseData,
          })
          createdCount++
        }
      } catch (error) {
        continue
      }
    }

    return createdCount
  },
}

export default caseService
