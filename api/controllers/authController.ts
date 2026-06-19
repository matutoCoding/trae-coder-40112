import { type Request, type Response } from 'express'
import { authService } from '../services/authService.js'
import { type AuthRequest } from '../middleware/auth.js'
import type { RegisterInput, LoginInput } from '../types/index.js'

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const input: RegisterInput = req.body
    const user = await authService.register(input)

    res.status(201).json({
      success: true,
      data: user,
      message: '用户注册成功',
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '用户注册失败',
    })
  }
}

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const input: LoginInput = req.body
    const result = await authService.login(input)

    res.status(200).json({
      success: true,
      data: result,
      message: '登录成功',
    })
  } catch (error) {
    res.status(401).json({
      success: false,
      error: error instanceof Error ? error.message : '登录失败',
    })
  }
}

export const logout = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    await authService.logout()
    res.status(200).json({
      success: true,
      message: '登出成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '登出失败',
    })
  }
}

export const getCurrentUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: '用户未认证',
      })
      return
    }

    const user = await authService.findById(req.user.id)
    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败',
    })
  }
}
