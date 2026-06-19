import { apiInstance } from './api'
import { request } from '../utils/request'
import type { MediationRoom, CreateMediationRoomInput, UpdateMediationRoomInput, PaginationParams, PaginatedResult } from '../types'

export const mediationRoomService = {
  getMediationRooms: async (params?: PaginationParams): Promise<PaginatedResult<MediationRoom>> => {
    return request.get<PaginatedResult<MediationRoom>>(apiInstance, '/mediation-rooms', { params })
  },

  createMediationRoom: async (data: CreateMediationRoomInput): Promise<MediationRoom> => {
    return request.post<MediationRoom>(apiInstance, '/mediation-rooms', data)
  },

  updateMediationRoom: async (id: string, data: UpdateMediationRoomInput): Promise<MediationRoom> => {
    return request.put<MediationRoom>(apiInstance, `/mediation-rooms/${id}`, data)
  },

  deleteMediationRoom: async (id: string): Promise<void> => {
    return request.delete<void>(apiInstance, `/mediation-rooms/${id}`)
  },
}

export default mediationRoomService
