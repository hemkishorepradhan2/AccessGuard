export interface ApiResponse<T = unknown> {
  status: number
  data: T
}

export interface TokenData {
  access_token: string
  token_type: string
  refresh_token?: string
}

interface JwtPayload {
  username: string
  role: string
  jti?: string
}

export interface User {
  username: string
  role: string
}

export interface AuditLog {
  id: number
  username: string
  event_type: string
  endpoint: string
  risk_score: number
  decision: string
  ip: string | null
  user_agent?: string
  details?: string | null
  suspicious: number
  timestamp: string
}

export interface AuditLogsData {
  total: number
  limit: number
  offset: number
  logs: AuditLog[]
}

const API_BASE = 'http://127.0.0.1:8080'

function getErrorMessage(data: unknown): string {
  if (typeof data === 'object' && data !== null) {
    const obj = data as Record<string, unknown>
    if (obj.detail) return String(obj.detail)
    if (obj.error) return String(obj.error)
    if (obj.message) return String(obj.message)
  }
  return 'An error occurred'
}

export { getErrorMessage }

async function handleJsonResponse<T = unknown>(res: Response): Promise<ApiResponse<T>> {
  const text = await res.text()
  let payload: T
  try {
    payload = JSON.parse(text || 'null') as T
  } catch (e) {
    payload = { error: 'Invalid JSON response', raw: text } as T
  }
  return { status: res.status, data: payload }
}

export async function postJSON<T = unknown>(path: string, body: unknown): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('access_token')
  const headers: HeadersInit = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  return handleJsonResponse<T>(res)
}

export async function postForm<T = unknown>(path: string, formData: Record<string, string>): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('access_token')
  const headers: HeadersInit = { 'Content-Type': 'application/x-www-form-urlencoded' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers,
    body: new URLSearchParams(formData),
  })
  return handleJsonResponse<T>(res)
}

export async function get<T = unknown>(path: string, token?: string | null): Promise<ApiResponse<T>> {
  const t = token || localStorage.getItem('access_token')
  const headers: HeadersInit = t ? { Authorization: `Bearer ${t}` } : {}
  const res = await fetch(`${API_BASE}${path}`, { headers })
  return handleJsonResponse<T>(res)
}

export function saveTokens(data: Partial<TokenData>): void {
  if (data.access_token) localStorage.setItem('access_token', data.access_token)
  if (data.refresh_token) localStorage.setItem('refresh_token', data.refresh_token)
}

export function getAccessToken(): string | null {
  return localStorage.getItem('access_token')
}

export function getRefreshToken(): string | null {
  return localStorage.getItem('refresh_token')
}

export function clearTokens(): void {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

export async function refreshAccessToken(): Promise<TokenData | null> {
  const refresh_token = getRefreshToken()
  if (!refresh_token) return null
  const resp = await postJSON<TokenData>('/refresh', { refresh_token })
  if (resp && resp.status >= 200 && resp.status < 300 && resp.data && resp.data.access_token) {
    saveTokens(resp.data)
    return resp.data
  }
  return null
}

export function parseJwt(token: string | null): JwtPayload | null {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodeURIComponent(escape(decoded))) as JwtPayload
  } catch (e) {
    return null
  }
}

export function getUserFromToken(): User | null {
  const t = getAccessToken()
  const p = parseJwt(t)
  if (!p) return null
  return { username: p.username, role: p.role }
}

export async function getLogs(limit: number = 50, offset: number = 0, filters: Record<string, unknown> = {}): Promise<ApiResponse<AuditLogsData>> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
    ...Object.entries(filters).reduce((acc, [key, value]) => {
      if (value !== null && value !== undefined) {
        acc[key] = String(value)
      }
      return acc
    }, {} as Record<string, string>),
  })
  return get<AuditLogsData>(`/admin/logs?${params.toString()}`)
}
export interface UserInfo {
  id: number
  username: string
  email: string
  role: string
}

export async function getUsers(role?: string): Promise<ApiResponse<UserInfo[]>> {
  const params = new URLSearchParams()
  if (role) params.append('role', role)
  return get<UserInfo[]>(`/admin/users${params.toString() ? '?' + params.toString() : ''}`)
}

export async function getUserProfile(): Promise<ApiResponse<UserInfo>> {
  return get<UserInfo>('/user/profile')
}

export async function getUserHistory(): Promise<ApiResponse<AuditLogsData>> {
  return get<AuditLogsData>('/user/history')
}