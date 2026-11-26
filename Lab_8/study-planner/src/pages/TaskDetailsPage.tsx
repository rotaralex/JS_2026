import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Task } from '../types/task'
import type { TaskFormData } from '../schemas/taskSchema'
import { taskRepository } from '../repositories/taskRepository'
import { useTaskContext } from '../hooks/useTaskContext'
import { useAuth } from '../hooks/useAuth'
import TaskFormDialog from '../components/TaskFormDialog'

export default function TaskDetailsPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const { tasks, updateTask, toggleTask, setTaskToDelete, showToast } = useTaskContext()
  const { isAuthenticated } = useAuth()

  const numericId = Number(taskId)
  const isInvalidId = !taskId || Number.isNaN(numericId)
  const localTask = tasks.find((t) => t.id === numericId)

  const [fetchedTask, setFetchedTask] = useState<Task | null>(null)
  const [isLoading, setIsLoading] = useState(!isInvalidId)
  const [error, setError] = useState<string | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)

  useEffect(() => {
    if (isInvalidId) return

    const controller = new AbortController()

    async function loadDetails() {
      setIsLoading(true)
      setError(null)
      try {
        if (numericId > 254 && localTask) {
          setFetchedTask(localTask)
          return
        }
        const data = await taskRepository.getById(numericId, controller.signal)
        setFetchedTask(data)
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setError((err as Error).message || 'Не вдалося завантажити завдання')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadDetails()
    return () => controller.abort()
  }, [numericId, isInvalidId, localTask])

  const task: Task | null = fetchedTask
    ? {
        ...fetchedTask,
        ...(localTask ?? {}),
      }
    : null

  const handleEditClick = () => {
    if (!isAuthenticated) {
      showToast('Для редагування потрібно увійти в систему', 'warning')
      navigate('/login', { state: { from: `/tasks/${taskId}` } })
      return
    }
    setIsEditOpen(true)
  }

  const handleEditSubmit = async (data: TaskFormData) => {
    if (!task) return
    await updateTask(task.id, data)
    setFetchedTask((prev) => (prev ? { ...prev, ...data } : prev))
  }

  const handleDeleteClick = () => {
    if (!task) return
    if (!isAuthenticated) {
      showToast('Для видалення потрібно увійти в систему', 'warning')
      navigate('/login', { state: { from: `/tasks/${taskId}` } })
      return
    }
    setTaskToDelete(task)
    navigate('/tasks')
  }

  if (isLoading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Завантаження деталей завдання...</p>
      </div>
    )
  }

  if (isInvalidId || error || !task) {
    return (
      <div className="state-box error-box">
        <p>{isInvalidId ? 'Некоректний ідентифікатор завдання' : error || 'Завдання не знайдено'}</p>
        <Link to="/tasks" className="retry-btn">
          ← Повернутися до списку
        </Link>
      </div>
    )
  }

  return (
    <div className="details-page">
      <div className="details-top-nav">
        <Link to="/tasks" className="back-link">
          ← Назад до списку завдань
        </Link>
      </div>

      <div className="details-card">
        <div className="details-card-header">
          <div>
            <span className="task-id-label">Task #{task.id}</span>
            <h1>{task.title}</h1>
          </div>
          <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
        </div>

        <p className="details-description">{task.description}</p>

        <div className="details-meta-grid">
          <div className="meta-item">
            <span className="meta-label">Статус</span>
            <span className={task.completed ? 'status-done' : 'status-active'}>
              {task.completed ? 'Виконано' : 'В процесі'}
            </span>
          </div>

          <div className="meta-item">
            <span className="meta-label">Категорія</span>
            <span>{task.category}</span>
          </div>

          <div className="meta-item">
            <span className="meta-label">Створив (Client metadata)</span>
            <span>{task.createdBy}</span>
          </div>

          <div className="meta-item">
            <span className="meta-label">Дата створення (Client metadata)</span>
            <span>{task.createdAt}</span>
          </div>
        </div>

        <div className="details-actions">
          {isAuthenticated && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => toggleTask(task.id)}
            >
              {task.completed ? 'Позначити невиконаним' : 'Позначити виконаним'}
            </button>
          )}
          <button type="button" className="primary-btn" onClick={handleEditClick}>
            Редагувати
          </button>
          <button type="button" className="danger-btn" onClick={handleDeleteClick}>
            Видалити
          </button>
        </div>
      </div>

      <TaskFormDialog
        open={isEditOpen}
        mode="edit"
        task={task}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
      />
    </div>
  )
}