import { apiInstance } from './api'
import { request } from '../utils/request'
import type { ScheduleApplication, CreateScheduleApplicationInput, ApprovalOperationInput, PaginationParams, PaginatedResult, ApprovalBranch } from '../types'

export interface GetApplicationsParams extends PaginationParams {
  status?: string
  applicantId?: string
  roomId?: string
  date?: string
}

export const scheduleApplicationService = {
  getApplications: async (params?: GetApplicationsParams): Promise<PaginatedResult<ScheduleApplication>> => {
    return request.get<PaginatedResult<ScheduleApplication>>(apiInstance, '/applications', { params })
  },

  createApplication: async (data: CreateScheduleApplicationInput): Promise<ScheduleApplication> => {
    return request.post<ScheduleApplication>(apiInstance, '/applications', data)
  },

  processApproval: async (id: string, data: ApprovalOperationInput): Promise<ScheduleApplication> => {
    return request.put<ScheduleApplication>(apiInstance, `/applications/${id}/approval`, data)
  },

  getApprovalChain: async (id: string): Promise<ApprovalBranch> => {
    return request.get<ApprovalBranch>(apiInstance, `/applications/${id}/approval-chain`)
  },
}

export default scheduleApplicationService
