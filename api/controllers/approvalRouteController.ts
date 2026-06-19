import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const getApprovalRoutes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { isActive } = req.query
    const routes = [
      {
        id: '1',
        name: '默认审批流程',
        description: '适用于一般案件的审批流程',
        conditions: [],
        branches: [
          {
            id: 'branch-1',
            name: '标准分支',
            conditions: [],
            steps: [
              { order: 1, role: 'clerk', stepName: '书记员审核' },
              { order: 2, role: 'judge', stepName: '法官审批' },
            ],
          },
        ],
        isDefault: true,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: '2',
        name: '大额案件审批流程',
        description: '适用于金额超过100万的案件',
        conditions: [
          { field: 'amount', operator: 'gt', value: 1000000 },
        ],
        branches: [
          {
            id: 'branch-2',
            name: '大额分支',
            conditions: [],
            steps: [
              { order: 1, role: 'clerk', stepName: '书记员审核' },
              { order: 2, role: 'judge', stepName: '法官审批' },
              { order: 3, role: 'admin', stepName: '管理员复核' },
            ],
          },
        ],
        isDefault: false,
        isActive: true,
        createdAt: new Date(),
      },
    ]

    let filteredRoutes = routes
    if (isActive !== undefined) {
      filteredRoutes = filteredRoutes.filter((route) => route.isActive === Boolean(isActive))
    }

    res.status(200).json({
      success: true,
      data: filteredRoutes,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取审批路由列表失败',
    })
  }
}

export const createApprovalRoute = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, conditions, branches, isDefault, isActive } = req.body

    if (!name || !branches || branches.length === 0) {
      res.status(400).json({
        success: false,
        error: '名称和审批分支为必填项',
      })
      return
    }

    const newRoute = {
      id: Date.now().toString(),
      name,
      description,
      conditions: conditions || [],
      branches,
      isDefault: isDefault || false,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date(),
    }

    res.status(201).json({
      success: true,
      data: newRoute,
      message: '审批路由创建成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建审批路由失败',
    })
  }
}
