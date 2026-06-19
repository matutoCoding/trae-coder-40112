import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const getMediationRooms = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.query
    const rooms = [
      {
        id: '1',
        name: '调解室A',
        location: '一楼101',
        capacity: 10,
        facilities: ['投影仪', '白板', '视频会议'],
        status: 'active',
        description: '大型调解室',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        name: '调解室B',
        location: '一楼102',
        capacity: 6,
        facilities: ['投影仪', '白板'],
        status: 'active',
        description: '中型调解室',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    const filteredRooms = status
      ? rooms.filter((room) => room.status === status)
      : rooms

    res.status(200).json({
      success: true,
      data: filteredRooms,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取调解室列表失败',
    })
  }
}

export const createMediationRoom = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, location, capacity, facilities, status, description } = req.body

    if (!name || !location || !capacity) {
      res.status(400).json({
        success: false,
        error: '名称、位置和容量为必填项',
      })
      return
    }

    const newRoom = {
      id: Date.now().toString(),
      name,
      location,
      capacity,
      facilities: facilities || [],
      status: status || 'active',
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    res.status(201).json({
      success: true,
      data: newRoom,
      message: '调解室创建成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建调解室失败',
    })
  }
}

export const updateMediationRoom = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, location, capacity, facilities, status, description } = req.body

    const updatedRoom = {
      id,
      name,
      location,
      capacity,
      facilities,
      status,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    res.status(200).json({
      success: true,
      data: updatedRoom,
      message: '调解室更新成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新调解室失败',
    })
  }
}

export const deleteMediationRoom = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    res.status(200).json({
      success: true,
      message: '调解室删除成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除调解室失败',
    })
  }
}
