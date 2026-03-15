export interface User {
  user_id: number
  username: string
  email?: string
  role: number
  avatar?: string
  create_time: string
  update_time?: string
}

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

export interface UserCodeRecord {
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
}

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
}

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
}

export interface VisitLog {
  log_id: number
  share_id: number
  ip_address?: string
  user_agent?: string
  visit_time: string
  duration?: number
}

export type StepAction =
  | 'compare'
  | 'swap'
  | 'assign'
  | 'enter'
  | 'exit'
  | 'visit'
  | 'push'
  | 'pop'
  | 'sorted'
  | 'complete'

export interface AlgorithmStep {
  stepId: number
  lineNumber: number
  codeFragment: string
  variables: Record<string, any>
  action: StepAction
  highlight?: number[]
  message?: string
}

export interface TreeNode {
  value: number | string
  left?: TreeNode
  right?: TreeNode
}

export interface SortConfig {
  array: number[]
  algorithm: string
}

export interface TreeConfig {
  nodes: (number | string | null)[]
  traversal: string
}

export interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
}
