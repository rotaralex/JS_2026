import { httpClient } from '../api/httpClient'
import type { AuthResponse, User } from '../types/task'
import type { LoginFormData } from '../schemas/authSchema'

export const authRepository = {
  async login(credentials: LoginFormData): Promise<AuthResponse> {
    return httpClient<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        expiresInMins: 60,
      }),
    })
  },

  async getMe(): Promise<User> {
    return httpClient<User>('/auth/me', {
      requiresAuth: true,
    })
  },
}