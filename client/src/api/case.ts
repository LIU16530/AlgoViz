import { get, post, put, del } from './index'
import type { ApiResponse } from './index'

export interface TeacherCase {
  case_id: number
  user_id: number
  template_id: number
  case_name: string
  category?: string
  custom_config: string
  custom_code?: string
  teaching_notes?: string
  create_time: string
  update_time?: string
  template?: {
    algorithm_name: string
    algorithm_type: number
  }
}

export interface SaveCaseParams {
  template_id: number
  case_name: string
  category?: string
  custom_config: string
  custom_code?: string
  teaching_notes?: string
}

export function getCaseList(params?: {
  category?: string
  template_id?: number
}): Promise<ApiResponse<TeacherCase[]>> {
  const query = new URLSearchParams()
  if (params?.category) query.append('category', params.category)
  if (params?.template_id) query.append('template_id', String(params.template_id))
  const queryString = query.toString()
  return get<TeacherCase[]>(`/case/list${queryString ? '?' + queryString : ''}`)
}

export function getCaseDetail(caseId: number): Promise<ApiResponse<TeacherCase>> {
  return get<TeacherCase>(`/case/detail/${caseId}`)
}

export function saveCase(data: SaveCaseParams): Promise<ApiResponse<{ case_id: number }>> {
  return post<{ case_id: number }>('/case/save', data)
}

export function updateCase(caseId: number, data: SaveCaseParams): Promise<ApiResponse<null>> {
  return put<null>(`/case/update/${caseId}`, data)
}

export function deleteCase(caseId: number): Promise<ApiResponse<null>> {
  return del<null>(`/case/delete/${caseId}`)
}
