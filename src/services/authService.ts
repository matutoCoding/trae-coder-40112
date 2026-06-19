import { apiInstance } from './api'
import { request, setToken, removeToken } from '../utils/request'
import type { LoginInput, LoginResult, RegisterInput, User } from '../types'

export const authService = {
  login: async (data: LoginInput): Promise<LoginResult> => {
    const result = await request.post<LoginResult>(apiInstance, '/auth/login', data)
    if (result.token) {
      setToken(result.token)
    }
    return result
  },

  register: async (data: RegisterInput): Promise<User> => {
    return request.post<User>(apiInstance, '/auth/register', data)
  },

  logout: async (): Promise<void> => {
    await request.post<void>(apiInstance, '/auth/logout')
    removeToken()
  },

  getCurrentUser: async (): Promise<User> => {
    return request.get<User>(apiInstance, '/auth/me')
  },
}

export default authService
