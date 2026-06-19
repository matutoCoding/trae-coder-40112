import { apiInstance } from './api'
import { request } from '../utils/request'
import type { ApprovalRoute, CreateApprovalRouteInput, UpdateApprovalRouteInput, PaginationParams, PaginatedResult } from '../types'

export const approvalRouteService = {
  getApprovalRoutes: async (params?: PaginationParams): Promise<PaginatedResult<ApprovalRoute>> => {
    return request.get<PaginatedResult<ApprovalRoute>>(apiInstance, '/approval-routes', { params })
  },

  createApprovalRoute: async (data: CreateApprovalRouteInput): Promise<ApprovalRoute> => {
    return request.post<ApprovalRoute>(apiInstance, '/approval-routes', data)
  },
}

export default approvalRouteService
