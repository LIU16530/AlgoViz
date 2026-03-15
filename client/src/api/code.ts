import { get, post, del } from './index'
import type { ApiResponse } from './index'

export interface CodeRecord {
  record_id: number
  user_id: number
  template_id: number
  user_code: string
  save_name?: string
  description?: string
  is_public: number
  like_count: number
  create_time: string
  update_time?: string
  template?: {
    algorithm_name: string
    algorithm_type: number
  }
}

export interface SaveCodeParams {
  template_id: number
  user_code: string
  save_name?: string
  description?: string
  is_public?: number
}

export function getCodeList(params?: {
  template_id?: number
  is_public?: number
}): Promise<ApiResponse<CodeRecord[]>> {
  const query = new URLSearchParams()
  if (params?.template_id) query.append('template_id', String(params.template_id))
  if (params?.is_public !== undefined) query.append('is_public', String(params.is_public))
  return get<CodeRecord[]>(`/code/list?${query.toString()}`)
}

export function getCodeDetail(recordId: number): Promise<ApiResponse<CodeRecord>> {
  return get<CodeRecord>(`/code/detail/${recordId}`)
}

export function saveCode(data: SaveCodeParams): Promise<ApiResponse<{ record_id: number }>> {
  return post<{ record_id: number }>('/code/save', data)
}

export function deleteCode(recordId: number): Promise<ApiResponse<null>> {
  return del<null>(`/code/delete/${recordId}`)
}
