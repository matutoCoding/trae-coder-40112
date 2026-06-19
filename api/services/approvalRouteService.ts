import { prisma } from '../lib/prisma'
import { serializeJson, deserializeJson } from '../utils/serializer'
import type {
  ApprovalRoute,
  ApprovalBranch,
  CreateApprovalRouteInput,
  UpdateApprovalRouteInput,
  RouteCondition,
  PaginationParams,
  PaginatedResult,
  ApprovalStep,
} from '../types'

interface ApplicationContext {
  caseType: string
  amount?: number
  department: string
}

interface ConditionsData {
  conditions: RouteCondition[]
}

interface StepsData {
  steps: ApprovalStep[]
}

function parseConditions(data: string | null | undefined): RouteCondition[] {
  const parsed = deserializeJson<ConditionsData>(data)
  return parsed?.conditions || []
}

function parseSteps(data: string | null | undefined): ApprovalStep[] {
  const parsed = deserializeJson<StepsData>(data)
  return parsed?.steps || []
}

function evaluateCondition(
  condition: RouteCondition,
  context: ApplicationContext,
): boolean {
  const { field, operator, value } = condition
  const fieldValue = context[field]

  if (fieldValue === undefined || fieldValue === null) {
    return false
  }

  switch (operator) {
    case 'eq':
      return fieldValue === value
    case 'ne':
      return fieldValue !== value
    case 'gt':
      return Number(fieldValue) > Number(value)
    case 'gte':
      return Number(fieldValue) >= Number(value)
    case 'lt':
      return Number(fieldValue) < Number(value)
    case 'lte':
      return Number(fieldValue) <= Number(value)
    case 'in':
      return Array.isArray(value) && value.includes(String(fieldValue))
    default:
      return false
  }
}

function evaluateConditions(
  conditions: RouteCondition[],
  context: ApplicationContext,
): boolean {
  if (conditions.length === 0) return true
  return conditions.every((condition) => evaluateCondition(condition, context))
}

export const approvalRouteService = {
  async findAll(
    params: PaginationParams & { isActive?: boolean } = {},
  ): Promise<PaginatedResult<ApprovalRoute>> {
    const { page = 1, pageSize = 10, isActive } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (isActive !== undefined) where.isActive = isActive

    const [data, total] = await Promise.all([
      prisma.approvalRoute.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        include: {
          branches: {
            orderBy: { createdAt: 'asc' },
          },
        },
      }),
      prisma.approvalRoute.count({ where }),
    ])

    return {
      data: data.map((route) => ({
        ...route,
        conditions: parseConditions(route.conditions),
        branches: route.branches.map((branch) => ({
          ...branch,
          conditions: parseConditions(branch.conditions),
          steps: parseSteps(branch.steps),
        })),
      })) as ApprovalRoute[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<ApprovalRoute | null> {
    const route = await prisma.approvalRoute.findUnique({
      where: { id },
      include: {
        branches: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })
    if (!route) return null
    return {
      ...route,
      conditions: parseConditions(route.conditions),
      branches: route.branches.map((branch) => ({
        ...branch,
        conditions: parseConditions(branch.conditions),
        steps: parseSteps(branch.steps),
      })),
    } as ApprovalRoute
  },

  async create(input: CreateApprovalRouteInput): Promise<ApprovalRoute> {
    if (input.isDefault) {
      await prisma.approvalRoute.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      })
    }

    const route = await prisma.approvalRoute.create({
      data: {
        name: input.name,
        description: input.description,
        conditions: serializeJson({ conditions: input.conditions }),
        isDefault: input.isDefault ?? false,
        isActive: input.isActive ?? true,
        branches: {
          create: input.branches.map((branch) => ({
            name: branch.name,
            conditions: serializeJson({ conditions: branch.conditions }),
            steps: serializeJson({ steps: branch.steps }),
          })),
        },
      },
      include: {
        branches: true,
      },
    })

    return {
      ...route,
      conditions: parseConditions(route.conditions),
      branches: route.branches.map((branch) => ({
        ...branch,
        conditions: parseConditions(branch.conditions),
        steps: parseSteps(branch.steps),
      })),
    } as ApprovalRoute
  },

  async update(
    id: string,
    input: UpdateApprovalRouteInput,
  ): Promise<ApprovalRoute> {
    if (input.isDefault) {
      await prisma.approvalRoute.updateMany({
        where: { isDefault: true, id: { not: id } },
        data: { isDefault: false },
      })
    }

    const data: Record<string, unknown> = {}
    if (input.name !== undefined) data.name = input.name
    if (input.description !== undefined) data.description = input.description
    if (input.conditions !== undefined) {
      data.conditions = serializeJson({ conditions: input.conditions })
    }
    if (input.isDefault !== undefined) data.isDefault = input.isDefault
    if (input.isActive !== undefined) data.isActive = input.isActive

    if (input.branches) {
      await prisma.approvalBranch.deleteMany({
        where: { routeId: id },
      })

      const route = await prisma.approvalRoute.update({
        where: { id },
        data: {
          ...data,
          branches: {
            create: input.branches.map((branch) => ({
              name: branch.name,
              conditions: serializeJson({ conditions: branch.conditions }),
              steps: serializeJson({ steps: branch.steps }),
            })),
          },
        },
        include: { branches: true },
      })

      return {
        ...route,
        conditions: parseConditions(route.conditions),
        branches: route.branches.map((branch) => ({
          ...branch,
          conditions: parseConditions(branch.conditions),
          steps: parseSteps(branch.steps),
        })),
      } as ApprovalRoute
    }

    const route = await prisma.approvalRoute.update({
      where: { id },
      data,
      include: { branches: true },
    })

    return {
      ...route,
      conditions: parseConditions(route.conditions),
      branches: route.branches.map((branch) => ({
        ...branch,
        conditions: parseConditions(branch.conditions),
        steps: parseSteps(branch.steps),
      })),
    } as ApprovalRoute
  },

  async delete(id: string): Promise<void> {
    await prisma.approvalBranch.deleteMany({
      where: { routeId: id },
    })
    await prisma.approvalRoute.delete({
      where: { id },
    })
  },

  async matchRoute(
    context: ApplicationContext,
  ): Promise<{ route: ApprovalRoute; branch: ApprovalBranch } | null> {
    const activeRoutes = await prisma.approvalRoute.findMany({
      where: { isActive: true },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
      include: {
        branches: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    let matchedRoute: typeof activeRoutes[0] | null = null
    let matchedBranch: (typeof activeRoutes[0])['branches'][0] | null = null

    for (const route of activeRoutes) {
      const routeConditions = parseConditions(route.conditions)
      const routeMatch = evaluateConditions(routeConditions, context)

      if (routeMatch || route.isDefault) {
        for (const branch of route.branches) {
          const branchConditions = parseConditions(branch.conditions)
          const branchMatch = evaluateConditions(branchConditions, context)

          if (branchMatch) {
            matchedRoute = route
            matchedBranch = branch
            break
          }
        }

        if (matchedRoute && matchedBranch) {
          break
        }

        if (route.isDefault && route.branches.length > 0) {
          matchedRoute = route
          matchedBranch = route.branches[0]
          break
        }
      }
    }

    if (!matchedRoute || !matchedBranch) {
      return null
    }

    return {
      route: {
        ...matchedRoute,
        conditions: parseConditions(matchedRoute.conditions),
        branches: matchedRoute.branches.map((b) => ({
          ...b,
          conditions: parseConditions(b.conditions),
          steps: parseSteps(b.steps),
        })),
      } as ApprovalRoute,
      branch: {
        ...matchedBranch,
        conditions: parseConditions(matchedBranch.conditions),
        steps: parseSteps(matchedBranch.steps),
      } as ApprovalBranch,
    }
  },

  async getApprovalChain(
    routeId: string,
    branchId: string,
  ): Promise<ApprovalStep[] | null> {
    const branch = await prisma.approvalBranch.findUnique({
      where: { id: branchId, routeId },
    })

    if (!branch) return null

    const steps = parseSteps(branch.steps)
    return steps.sort((a, b) => a.order - b.order)
  },

  async setDefaultRoute(id: string): Promise<ApprovalRoute> {
    await prisma.approvalRoute.updateMany({
      where: { isDefault: true },
      data: { isDefault: false },
    })

    const route = await prisma.approvalRoute.update({
      where: { id },
      data: { isDefault: true },
      include: { branches: true },
    })

    return {
      ...route,
      conditions: parseConditions(route.conditions),
      branches: route.branches.map((branch) => ({
        ...branch,
        conditions: parseConditions(branch.conditions),
        steps: parseSteps(branch.steps),
      })),
    } as ApprovalRoute
  },

  async getBranchesByRouteId(routeId: string): Promise<ApprovalBranch[]> {
    const branches = await prisma.approvalBranch.findMany({
      where: { routeId },
      orderBy: { createdAt: 'asc' },
    })

    return branches.map((branch) => ({
      ...branch,
      conditions: parseConditions(branch.conditions),
      steps: parseSteps(branch.steps),
    })) as ApprovalBranch[]
  },
}

export default approvalRouteService
