import { get, post, put, del } from './index'
import type { ApiResponse } from './index'

export interface ShareLink {
  share_id: number
  case_id: number
  share_code: string
  visit_count: number
  last_visit_time?: string
  total_duration: number
  create_time: string
  expire_time?: string
  is_valid: number
  case?: {
    case_name: string
  }
}

export interface VisitLog {
  log_id: number
  share_id: number
  ip_address?: string
  user_agent?: string
  visit_time: string
  duration?: number
}

export interface ShareDetail {
  case_name: string
  template: {
    template_id: number
    algorithm_name: string
    algorithm_type: number
    template_code: string
  }
  custom_config: string
  custom_code?: string
  teaching_notes?: string
}

export interface GenerateShareParams {
  case_id: number
  expire_time?: string
}

export function getShareList(): Promise<ApiResponse<ShareLink[]>> {
  return get<ShareLink[]>('/share/list')
}

export function generateShareLink(
  data: GenerateShareParams
): Promise<ApiResponse<{ share_id: number; share_code: string }>> {
  return post<{ share_id: number; share_code: string }>('/share/generate', data)
}

export function getShareDetail(shareCode: string): Promise<ApiResponse<ShareDetail>> {
  return get<ShareDetail>(`/share/detail/${shareCode}`)
}

export function getShareStat(shareId: number): Promise<
  ApiResponse<{
    share_id: number
    visit_count: number
    total_duration: number
    last_visit_time?: string
    visit_logs: VisitLog[]
  }>
> {
  return get(`/share/stat/${shareId}`)
}

export function deleteShare(shareId: number): Promise<ApiResponse<null>> {
  return del<null>(`/share/delete/${shareId}`)
}

export function renewShare(shareId: number, expireTime?: string): Promise<ApiResponse<null>> {
  return put<null>(`/share/renew/${shareId}`, { expire_time: expireTime })
}
