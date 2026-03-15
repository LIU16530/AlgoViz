import { post, get, put } from './index'
import type { ApiResponse } from './index'

export interface User {
  user_id: number
  username: string
  email?: string
  role: number
  avatar?: string
  create_time: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  role: number
  email?: string
}

export interface UpdatePasswordParams {
  oldPassword: string
  newPassword: string
}

export interface UpdateUserParams {
  email?: string
  avatar?: string
}

export function login(username: string, password: string): Promise<ApiResponse<LoginResponse>> {
  return post<LoginResponse>('/user/login', { username, password })
}

export function register(
  username: string,
  password: string,
  role: number,
  email?: string
): Promise<ApiResponse<User>> {
  return post<User>('/user/register', { username, password, role, email })
}

export function getUserInfo(): Promise<ApiResponse<User>> {
  return get<User>('/user/info')
}

export function updateUserInfo(data: UpdateUserParams): Promise<ApiResponse<User>> {
  return put<User>('/user/update', data)
}

export function updatePassword(data: UpdatePasswordParams): Promise<ApiResponse<null>> {
  return put<null>('/user/password', data)
}

export function logout(): Promise<ApiResponse<null>> {
  return post<null>('/user/logout')
}
