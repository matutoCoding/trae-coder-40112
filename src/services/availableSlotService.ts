import { apiInstance } from './api'
import { request } from '../utils/request'
import type { AvailableSlot, UpdateAvailableSlotInput, PaginationParams, PaginatedResult } from '../types'

export interface GetSlotsParams extends PaginationParams {
  roomId?: string
  date?: string
  status?: string
}

export const availableSlotService = {
  getAvailableSlots: async (params?: GetSlotsParams): Promise<PaginatedResult<AvailableSlot>> => {
    return request.get<PaginatedResult<AvailableSlot>>(apiInstance, '/available-slots', { params })
  },

  updateAvailableSlot: async (id: string, data: UpdateAvailableSlotInput): Promise<AvailableSlot> => {
    return request.put<AvailableSlot>(apiInstance, `/available-slots/${id}`, data)
  },
}

export default availableSlotService
