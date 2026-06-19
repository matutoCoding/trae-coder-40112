import { apiInstance } from './api'
import { request } from '../utils/request'
import type { CaseInfo, SearchCaseInput, PaginationParams, PaginatedResult } from '../types'

export interface SearchCaseParams extends SearchCaseInput, PaginationParams {}

export const caseService = {
  searchCases: async (params?: SearchCaseParams): Promise<PaginatedResult<CaseInfo>> => {
    return request.get<PaginatedResult<CaseInfo>>(apiInstance, '/cases/search', { params })
  },
}

export default caseService
