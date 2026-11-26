import { useEffect, useState, useCallback, type ReactNode } from 'react'
import type { Task, ToastMessage } from '../types/task'
import type { TaskFormData } from '../schemas/taskSchema'
import { taskRepository } from '../repositories/taskRepository'
import { useAuth } from '../hooks/useAuth'
import { TaskContext } from './taskContextDef'

const ITEMS_PER_PAGE = 10

export function TaskProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()

  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const [totalTasks, setTotalTasks] = useState<number>(0)
  const [reloadTrigger, setReloadTrigger] = useState<number>(0)

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const totalPages = Math.max(1, Math.ceil(totalTasks / ITEMS_PER_PAGE))

  useEffect(() => {
    const controller = new AbortController()
    const skip = (page - 1) * ITEMS_PER_PAGE

    async function loadTasks() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await taskRepository.getAll(ITEMS_PER_PAGE, skip, controller.signal)
        setTasks(result.tasks)
        setTotalTasks(result.total)
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setError((err as Error).message || 'Помилка завантаження завдань')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadTasks()
    return () => controller.abort()
  }, [page, reloadTrigger])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.duration || 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: Date.now(), text, type, duration: 3000 })
  }, [])

  const dismissToast = () => setToast(null)
  const retryFetch = () => setReloadTrigger((prev) => prev + 1)

  const ensureAuthenticated = () => {
    if (!isAuthenticated || !user) {
      showToast('Для цієї дії потрібно увійти в систему', 'warning')
      throw new Error('Unauthorized')
    }
  }

  const addTask = async (data: TaskFormData) => {
    ensureAuthenticated()
    try {
      const created = await taskRepository.create(data, user!.username)
      setTasks((prev) => [created, ...prev])
      setTotalTasks((prev) => prev + 1)
      showToast('Завдання успішно створено!')
    } catch (err) {
      showToast((err as Error).message || 'Помилка створення завдання', 'error')
      throw err
    }
  }

  const updateTask = async (id: number, data: TaskFormData) => {
    ensureAuthenticated()
    try {
      const updatedFields = await taskRepository.update(id, data)
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updatedFields } : t))
      )
      showToast('Завдання оновлено!')
    } catch (err) {
      showToast((err as Error).message || 'Помилка оновлення завдання', 'error')
      throw err
    }
  }

  const toggleTask = async (id: number) => {
    ensureAuthenticated()
    const target = tasks.find((t) => t.id === id)
    if (!target) return

    const nextCompleted = !target.completed
    try {
      await taskRepository.update(id, { completed: nextCompleted })
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
      )
      showToast(nextCompleted ? 'Завдання виконано' : 'Завдання повернуто в роботу', 'info')
    } catch (err) {
      showToast((err as Error).message || 'Помилка зміни статусу', 'error')
    }
  }

  const confirmDeleteTask = async () => {
    ensureAuthenticated()
    if (!taskToDelete) return
    const id = taskToDelete.id
    try {
      await taskRepository.delete(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      setTotalTasks((prev) => Math.max(0, prev - 1))
      setTaskToDelete(null)
      showToast('Завдання видалено', 'info')
    } catch (err) {
      showToast((err as Error).message || 'Помилка видалення', 'error')
    }
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        isLoading,
        error,
        retryFetch,
        page,
        totalPages,
        totalTasks,
        setPage,
        taskToDelete,
        setTaskToDelete,
        toast,
        showToast,
        dismissToast,
        addTask,
        updateTask,
        toggleTask,
        confirmDeleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}