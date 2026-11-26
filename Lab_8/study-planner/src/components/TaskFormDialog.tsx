import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taskSchema, type TaskFormData } from '../schemas/taskSchema'
import type { Task } from '../types/task'

export interface TaskFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  task?: Task
  onClose: () => void
  onSubmit: (data: TaskFormData) => Promise<void>
}

export default function TaskFormDialog({
  open,
  mode,
  task,
  onClose,
  onSubmit,
}: TaskFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      category: task?.category ?? 'React',
      priority: task?.priority ?? 'medium',
    },
  })

  // Оновлюємо значення форми при відкритті або зміні завдання
  useEffect(() => {
    if (open) {
      reset({
        title: task?.title ?? '',
        description: task?.description ?? '',
        category: task?.category ?? 'React',
        priority: task?.priority ?? 'medium',
      })
    }
  }, [open, task, reset])

  // Закриття діалогу клавішею Escape
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, isSubmitting, onClose])

  if (!open) return null

  const handleFormSubmit = async (data: TaskFormData) => {
    await onSubmit(data)
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-dialog-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="task-dialog-title">
            {mode === 'create' ? 'Нове навчальне завдання' : 'Редагувати завдання'}
          </h3>
          <button
            type="button"
            className="modal-close"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Закрити"
          >
            ✕
          </button>
        </div>

        <form className="dialog-form" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="field-group">
            <label htmlFor="task-title">Назва завдання *</label>
            <input
              id="task-title"
              type="text"
              autoFocus
              disabled={isSubmitting}
              {...register('title')}
            />
            {errors.title && <span className="field-error">{errors.title.message}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="task-desc">Опис</label>
            <textarea
              id="task-desc"
              rows={3}
              disabled={isSubmitting}
              {...register('description')}
            />
            {errors.description && (
              <span className="field-error">{errors.description.message}</span>
            )}
          </div>

          <div className="form-row">
            <div className="field-group">
              <label htmlFor="task-category">Категорія *</label>
              <input
                id="task-category"
                type="text"
                disabled={isSubmitting}
                {...register('category')}
              />
              {errors.category && (
                <span className="field-error">{errors.category.message}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="task-priority">Пріоритет</label>
              <select id="task-priority" disabled={isSubmitting} {...register('priority')}>
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>
            </div>
          </div>

          <div className="confirm-actions">
            <button
              type="button"
              className="cancel-edit-btn"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Скасувати
            </button>
            <button type="submit" className="primary-btn" disabled={isSubmitting}>
              {isSubmitting
                ? 'Збереження...'
                : mode === 'create'
                  ? 'Створити'
                  : 'Зберегти'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}