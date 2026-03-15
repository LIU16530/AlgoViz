import { get } from './index'
import type { ApiResponse } from './index'

export interface AlgorithmTemplate {
  template_id: number
  algorithm_type: number
  algorithm_name: string
  algorithm_code: string
  template_code: string
  description?: string
  difficulty: number
  create_time: string
}

export function getTemplateList(params?: {
  algorithm_type?: number
  difficulty?: number
}): Promise<ApiResponse<AlgorithmTemplate[]>> {
  const query = new URLSearchParams()
  if (params?.algorithm_type) query.append('algorithm_type', String(params.algorithm_type))
  if (params?.difficulty) query.append('difficulty', String(params.difficulty))
  const queryString = query.toString()
  return get<AlgorithmTemplate[]>(`/template/list${queryString ? '?' + queryString : ''}`)
}

export function getTemplateDetail(templateId: number): Promise<ApiResponse<AlgorithmTemplate>> {
  return get<AlgorithmTemplate>(`/template/detail/${templateId}`)
}
