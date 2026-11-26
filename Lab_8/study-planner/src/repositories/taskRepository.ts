import { httpClient } from '../api/httpClient'
import type { ApiTodo, Task, TodosResponse } from '../types/task'

// Мапінг з API DTO у domain model (createdBy та createdAt — client-owned metadata)
function toTask(dto: ApiTodo, overrides?: Partial<Task>): Task {
  return {
    id: dto.id,
    title: dto.todo,
    description: overrides?.description ?? 'Опис завдання із навчального репозиторію',
    completed: dto.completed,
    priority: overrides?.priority ?? 'medium',
    category: overrides?.category ?? 'General',
    createdBy: overrides?.createdBy ?? `User #${dto.userId}`,
    createdAt: overrides?.createdAt ?? new Date('2026-10-01T10:00:00').toLocaleDateString('uk-UA'),
  }
}

export interface PaginatedTasks {
  tasks: Task[]
  total: number
  skip: number
  limit: number
}

export const taskRepository = {
  async getAll(
    limit = 10,
    skip = 0,
    signal?: AbortSignal
  ): Promise<PaginatedTasks> {
    const data = await httpClient<TodosResponse>('/todos', {
      params: { limit, skip },
      signal,
    })

    return {
      tasks: data.todos.map((dto) => toTask(dto)),
      total: data.total,
      skip: data.skip,
      limit: data.limit,
    }
  },

  async getById(id: number, signal?: AbortSignal): Promise<Task> {
    const dto = await httpClient<ApiTodo>(`/todos/${id}`, { signal })
    return toTask(dto)
  },

  async create(
    taskData: Omit<Task, 'id' | 'completed' | 'createdBy' | 'createdAt'>,
    authorUsername: string
  ): Promise<Task> {
    const dto = await httpClient<ApiTodo>('/todos/add', {
      method: 'POST',
      requiresAuth: true,
      body: JSON.stringify({
        todo: taskData.title,
        completed: false,
        userId: 1,
      }),
    })

    return toTask(
      { ...dto, id: Date.now() },
      {
        description: taskData.description,
        priority: taskData.priority,
        category: taskData.category,
        createdBy: authorUsername,
        createdAt: new Date().toLocaleString('uk-UA'),
      }
    )
  },

  async update(
    id: number,
    updates: Partial<Pick<Task, 'title' | 'completed' | 'description' | 'priority' | 'category'>>
  ): Promise<Partial<Task>> {
    const payload: Record<string, unknown> = {}
    if (updates.title !== undefined) payload.todo = updates.title
    if (updates.completed !== undefined) payload.completed = updates.completed

    if (id > 254) {
      return updates
    }

    const dto = await httpClient<ApiTodo>(`/todos/${id}`, {
      method: 'PUT',
      requiresAuth: true,
      body: JSON.stringify(payload),
    })

    return {
      ...updates,
      title: dto.todo,
      completed: dto.completed,
    }
  },

  async delete(id: number): Promise<void> {
    if (id > 254) return

    await httpClient<ApiTodo & { isDeleted?: boolean }>(`/todos/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    })
  },
}