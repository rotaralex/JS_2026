import { createContext } from 'react'
import type { Task, ToastMessage } from '../types/task'
import type { TaskFormData } from '../schemas/taskSchema'

export interface TaskContextType {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  retryFetch: () => void
  page: number
  totalPages: number
  totalTasks: number
  setPage: (page: number) => void
  taskToDelete: Task | null
  setTaskToDelete: (task: Task | null) => void
  toast: ToastMessage | null
  showToast: (text: string, type?: ToastMessage['type']) => void
  dismissToast: () => void
  addTask: (data: TaskFormData) => Promise<void>
  updateTask: (id: number, data: TaskFormData) => Promise<void>
  toggleTask: (id: number) => Promise<void>
  confirmDeleteTask: () => Promise<void>
}

export const TaskContext = createContext<TaskContextType | undefined>(undefined)