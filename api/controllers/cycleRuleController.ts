import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const getCycleRules = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { roomId, isActive } = req.query
    const rules = [
      {
        id: '1',
        name: '常规排期规则',
        roomId: '1',
        weeklySchedule: [
          {
            dayOfWeek: 1,
            timeSlots: [
              { startTime: '09:00', endTime: '11:30' },
              { startTime: '14:00', endTime: '16:30' },
            ],
          },
          {
            dayOfWeek: 3,
            timeSlots: [
              { startTime: '09:00', endTime: '11:30' },
              { startTime: '14:00', endTime: '16:30' },
            ],
          },
          {
            dayOfWeek: 5,
            timeSlots: [
              { startTime: '09:00', endTime: '11:30' },
            ],
          },
        ],
        effectiveFrom: new Date('2025-01-01'),
        effectiveTo: new Date('2025-12-31'),
        isActive: true,
        createdAt: new Date(),
      },
    ]

    let filteredRules = rules
    if (roomId) {
      filteredRules = filteredRules.filter((rule) => rule.roomId === roomId)
    }
    if (isActive !== undefined) {
      filteredRules = filteredRules.filter((rule) => rule.isActive === Boolean(isActive))
    }

    res.status(200).json({
      success: true,
      data: filteredRules,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取周期规则列表失败',
    })
  }
}

export const createCycleRule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, roomId, weeklySchedule, effectiveFrom, effectiveTo, isActive } = req.body

    if (!name || !roomId || !weeklySchedule || !effectiveFrom) {
      res.status(400).json({
        success: false,
        error: '名称、调解室ID、周排期和生效日期为必填项',
      })
      return
    }

    const newRule = {
      id: Date.now().toString(),
      name,
      roomId,
      weeklySchedule,
      effectiveFrom: new Date(effectiveFrom),
      effectiveTo: effectiveTo ? new Date(effectiveTo) : null,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date(),
    }

    res.status(201).json({
      success: true,
      data: newRule,
      message: '周期规则创建成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建周期规则失败',
    })
  }
}

export const generateSlots = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { startDate, endDate } = req.body

    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: '开始日期和结束日期为必填项',
      })
      return
    }

    const generatedSlots = [
      {
        id: 'slot-1',
        roomId: '1',
        date: new Date(startDate),
        startTime: '09:00',
        endTime: '11:30',
        status: 'available',
        generatedFrom: id,
        createdAt: new Date(),
      },
      {
        id: 'slot-2',
        roomId: '1',
        date: new Date(startDate),
        startTime: '14:00',
        endTime: '16:30',
        status: 'available',
        generatedFrom: id,
        createdAt: new Date(),
      },
    ]

    res.status(200).json({
      success: true,
      data: generatedSlots,
      message: `成功生成 ${generatedSlots.length} 个可约时段`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '批量生成可约时段失败',
    })
  }
}
