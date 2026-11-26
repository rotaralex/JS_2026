import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useTaskContext } from '../hooks/useTaskContext'
import { useAuth } from '../hooks/useAuth'
import TaskStats from '../components/TaskStats'
import Pagination from '../components/Pagination'
import TaskFormDialog from '../components/TaskFormDialog'
import type { FilterStatus, Priority } from '../types/task'

export default function TasksPage() {
  const {
    tasks,
    isLoading,
    error,
    retryFetch,
    addTask,
    toggleTask,
    setTaskToDelete,
    showToast,
  } = useTaskContext()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [searchParams, setSearchParams] = useSearchParams()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  // Читаємо фільтри напряму з URL Query Params
  const statusFilter = (searchParams.get('status') as FilterStatus) || 'all'
  const priorityFilter = (searchParams.get('priority') as Priority | 'all') || 'all'

  const updateQueryParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next)
  }

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      showToast('Увійдіть у систему, щоб створювати завдання', 'warning')
      navigate('/login', { state: { from: '/tasks' } })
      return
    }
    setIsCreateOpen(true)
  }

  const handleToggle = async (id: number) => {
    if (!isAuthenticated) {
      showToast('Увійдіть у систему, щоб змінювати статус', 'warning')
      navigate('/login', { state: { from: '/tasks' } })
      return
    }
    await toggleTask(id)
  }

  const handleDeleteClick = (task: (typeof tasks)[number]) => {
    if (!isAuthenticated) {
      showToast('Увійдіть у систему, щоб видаляти завдання', 'warning')
      navigate('/login', { state: { from: '/tasks' } })
      return
    }
    setTaskToDelete(task)
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'completed' && task.completed) ||
      (statusFilter === 'pending' && !task.completed)

    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter

    return matchesStatus && matchesPriority
  })

  return (
    <div>
      <div className="page-top-bar">
        <div>
          <h1>Навчальні завдання</h1>
          <p className="subtitle">Керування планом навчання та прогресом</p>
        </div>
        <button
          type="button"
          className="fab-add-btn"
          onClick={handleOpenCreate}
          title={isAuthenticated ? 'Додати завдання' : 'Увійдіть для створення'}
        >
          + Нове завдання
        </button>
      </div>

      <TaskStats />

      {/* Фільтри через URL Query Params */}
      <div className="query-filters">
        <div className="filters">
          <button
            className={statusFilter === 'all' ? 'active' : ''}
            onClick={() => updateQueryParam('status', 'all')}
          >
            Всі
          </button>
          <button
            className={statusFilter === 'completed' ? 'active' : ''}
            onClick={() => updateQueryParam('status', 'completed')}
          >
            Виконані
          </button>
          <button
            className={statusFilter === 'pending' ? 'active' : ''}
            onClick={() => updateQueryParam('status', 'pending')}
          >
            Не виконані
          </button>
        </div>

        <select
          className="priority-select"
          value={priorityFilter}
          onChange={(e) => updateQueryParam('priority', e.target.value)}
          aria-label="Фільтр за пріоритетом"
        >
          <option value="all">Усі пріоритети</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {isLoading && (
        <div className="state-box">
          <div className="spinner" />
          <p>Loading...</p>
        </div>
      )}

      {error && (
        <div className="state-box error-box">
          <p>Помилка завантаження: {error}</p>
          <button className="retry-btn" onClick={retryFetch}>
            Спробувати ще
          </button>
        </div>
      )}

      {!isLoading && !error && filteredTasks.length === 0 && (
        <p className="empty-msg">Завдань за обраними фільтрами не знайдено.</p>
      )}

      {!isLoading && !error && filteredTasks.length > 0 && (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-header">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task.id)}
                />
                <Link to={`/tasks/${task.id}`} className="task-title task-link">
                  {task.title}
                </Link>
                <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
              </div>

              {task.description && <p className="task-desc">{task.description}</p>}

              <div className="task-footer">
                <span className="task-category">{task.category}</span>
                <div className="item-actions">
                  <Link to={`/tasks/${task.id}`} className="details-btn">
                    Деталі →
                  </Link>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDeleteClick(task)}
                  >
                    Видалити
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination />

      <TaskFormDialog
        open={isCreateOpen}
        mode="create"
        onClose={() => setIsCreateOpen(false)}
        onSubmit={addTask}
      />
    </div>
  )
}