export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  completed: boolean
  priority: Priority
  category: string
  // Client-owned metadata (DummyJSON не повертає ці поля)
  createdBy: string
  createdAt: string
}

export interface ApiTodo {
  id: number
  todo: string
  completed: boolean
  userId: number
}

export interface TodosResponse {
  todos: ApiTodo[]
  total: number
  skip: number
  limit: number
}

export interface User {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
}

export interface AuthResponse extends User {
  accessToken: string
  refreshToken: string
}

export type FilterStatus = 'all' | 'completed' | 'pending'

export interface ToastMessage {
  id: number
  text: string
  type: 'success' | 'info' | 'warning' | 'error'
  duration?: number
}