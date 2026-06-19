import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const getAvailableSlots = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { roomId, date, startDate, endDate, status } = req.query

    const slots = [
      {
        id: 'slot-1',
        roomId: '1',
        date: new Date(),
        startTime: '09:00',
        endTime: '11:30',
        status: 'available',
        generatedFrom: '1',
        createdAt: new Date(),
      },
      {
        id: 'slot-2',
        roomId: '1',
        date: new Date(),
        startTime: '14:00',
        endTime: '16:30',
        status: 'booked',
        generatedFrom: '1',
        createdAt: new Date(),
      },
      {
        id: 'slot-3',
        roomId: '2',
        date: new Date(),
        startTime: '09:00',
        endTime: '11:30',
        status: 'available',
        generatedFrom: '2',
        createdAt: new Date(),
      },
    ]

    let filteredSlots = slots
    if (roomId) {
      filteredSlots = filteredSlots.filter((slot) => slot.roomId === roomId)
    }
    if (date) {
      const targetDate = new Date(date as string).toDateString()
      filteredSlots = filteredSlots.filter(
        (slot) => new Date(slot.date).toDateString() === targetDate,
      )
    }
    if (startDate && endDate) {
      const start = new Date(startDate as string)
      const end = new Date(endDate as string)
      filteredSlots = filteredSlots.filter(
        (slot) => slot.date >= start && slot.date <= end,
      )
    }
    if (status) {
      filteredSlots = filteredSlots.filter((slot) => slot.status === status)
    }

    res.status(200).json({
      success: true,
      data: filteredSlots,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '查询可约时段失败',
    })
  }
}

export const updateAvailableSlot = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { startTime, endTime, status } = req.body

    const updatedSlot = {
      id,
      roomId: '1',
      date: new Date(),
      startTime: startTime || '09:00',
      endTime: endTime || '11:30',
      status: status || 'available',
      generatedFrom: '1',
      createdAt: new Date(),
    }

    res.status(200).json({
      success: true,
      data: updatedSlot,
      message: '时段调整成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '调整时段失败',
    })
  }
}
