import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse } from '../types'

const TOKEN_KEY = 'token'

export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY)
}

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token)
}

export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
}

const handleResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  const { data } = response
  if (data.success && data.data !== undefined) {
    return data.data
  }
  throw new Error(data.message || data.error || '请求失败')
}

const handleError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      removeToken()
      window.location.href = '/login'
    }
    const message = error.response?.data?.message || error.response?.data?.error || error.message
    throw new Error(message)
  }
  throw error instanceof Error ? error : new Error('未知错误')
}

export const createRequest = (baseURL: string): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getToken()
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  instance.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(error)
  )

  return instance
}

export const request = {
  get: async <T>(instance: AxiosInstance, url: string, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await instance.get<ApiResponse<T>>(url, config)
      return handleResponse<T>(response)
    } catch (error) {
      return handleError(error)
    }
  },

  post: async <T>(instance: AxiosInstance, url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await instance.post<ApiResponse<T>>(url, data, config)
      return handleResponse<T>(response)
    } catch (error) {
      return handleError(error)
    }
  },

  put: async <T>(instance: AxiosInstance, url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await instance.put<ApiResponse<T>>(url, data, config)
      return handleResponse<T>(response)
    } catch (error) {
      return handleError(error)
    }
  },

  patch: async <T>(instance: AxiosInstance, url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await instance.patch<ApiResponse<T>>(url, data, config)
      return handleResponse<T>(response)
    } catch (error) {
      return handleError(error)
    }
  },

  delete: async <T>(instance: AxiosInstance, url: string, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await instance.delete<ApiResponse<T>>(url, config)
      return handleResponse<T>(response)
    } catch (error) {
      return handleError(error)
    }
  },
}
