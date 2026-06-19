import { apiInstance } from './api'
import { request } from '../utils/request'
import type { CycleRule, CreateCycleRuleInput, UpdateCycleRuleInput, GenerateSlotsInput, PaginationParams, PaginatedResult, AvailableSlot } from '../types'

export const cycleRuleService = {
  getCycleRules: async (params?: PaginationParams): Promise<PaginatedResult<CycleRule>> => {
    return request.get<PaginatedResult<CycleRule>>(apiInstance, '/cycle-rules', { params })
  },

  createCycleRule: async (data: CreateCycleRuleInput): Promise<CycleRule> => {
    return request.post<CycleRule>(apiInstance, '/cycle-rules', data)
  },

  generateSlots: async (id: string, data: GenerateSlotsInput): Promise<AvailableSlot[]> => {
    return request.post<AvailableSlot[]>(apiInstance, `/cycle-rules/${id}/generate`, data)
  },
}

export default cycleRuleService
