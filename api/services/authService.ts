import { prisma } from '../lib/prisma'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type {
  User,
  LoginInput,
  LoginResult,
  RegisterInput,
  UserRole,
  PaginationParams,
  PaginatedResult,
} from '../types'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn']

function generateToken(user: { id: string; username: string; name: string; role: string; department?: string }): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      department: user.department,
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
    },
  )
}

export function verifyToken(token: string): { id: string; role: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string }
    return decoded
  } catch (error) {
    return null
  }
}

export const authService = {
  async register(input: RegisterInput): Promise<User> {
    const existingUser = await prisma.user.findUnique({
      where: { username: input.username },
    })

    if (existingUser) {
      throw new Error('Username already exists')
    }

    const hashedPassword = await bcrypt.hash(input.password, 10)

    const user = await prisma.user.create({
      data: {
        username: input.username,
        password: hashedPassword,
        name: input.name,
        role: input.role,
        department: input.department,
        isActive: true,
      },
    })

    const { password, ...userWithoutPassword } = user
    return userWithoutPassword as User
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const user = await prisma.user.findUnique({
      where: { username: input.username },
    })

    if (!user) {
      throw new Error('Invalid username or password')
    }

    if (!user.isActive) {
      throw new Error('User account is disabled')
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password)
    if (!isPasswordValid) {
      throw new Error('Invalid username or password')
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      department: user.department ?? undefined,
    })
    const { password, ...userWithoutPassword } = user

    return {
      user: userWithoutPassword as User,
      token,
    }
  },

  async logout(): Promise<void> {},

  async findAll(
    params: PaginationParams & { role?: UserRole; isActive?: boolean } = {},
  ): Promise<PaginatedResult<User>> {
    const { page = 1, pageSize = 10, role, isActive } = params
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (role) where.role = role
    if (isActive !== undefined) where.isActive = isActive

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          name: true,
          role: true,
          department: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ])

    return {
      data: data as User[],
      total,
      page,
      pageSize,
    }
  },

  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })
    return user as User | null
  },

  async findByUsername(username: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })
    return user as User | null
  },

  async update(
    id: string,
    input: Partial<Omit<User, 'id' | 'password' | 'createdAt'>> & { password?: string },
  ): Promise<User> {
    const data: Record<string, unknown> = {}
    if (input.name !== undefined) data.name = input.name
    if (input.role !== undefined) data.role = input.role
    if (input.department !== undefined) data.department = input.department
    if (input.isActive !== undefined) data.isActive = input.isActive
    if (input.password !== undefined) {
      data.password = await bcrypt.hash(input.password, 10)
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })

    return user as User
  },

  async delete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    })
  },

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new Error('User not found')
    }

    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password)
    if (!isOldPasswordValid) {
      throw new Error('Invalid old password')
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    })
  },

  async resetPassword(userId: string, newPassword: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    })
  },

  async toggleUserStatus(id: string): Promise<User> {
    const user = await prisma.user.findUnique({
      where: { id },
    })

    if (!user) {
      throw new Error('User not found')
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })

    return updated as User
  },

  async getUsersByRole(role: UserRole): Promise<User[]> {
    const users = await prisma.user.findMany({
      where: { role, isActive: true },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    })
    return users as User[]
  },

  async getApprovers(): Promise<User[]> {
    const users = await prisma.user.findMany({
      where: {
        role: { in: ['admin', 'mediation_admin', 'approver'] },
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    })
    return users as User[]
  },

  async validateToken(token: string): Promise<User | null> {
    const decoded = verifyToken(token)
    if (!decoded) return null

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        createdAt: true,
      },
    })

    if (!user || !user.isActive) return null
    return user as User
  },

  async refreshToken(user: { id: string; username: string; name: string; role: string; department?: string }): Promise<string> {
    return generateToken(user)
  },
}

export default authService
