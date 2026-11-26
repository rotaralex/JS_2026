import { useState, useEffect, type ReactNode } from 'react'
import type { User } from '../types/task'
import type { LoginFormData } from '../schemas/authSchema'
import { authRepository } from '../repositories/authRepository'
import { setHttpClientToken } from '../api/httpClient'
import { AuthContext } from './authContextDef'

const TOKEN_KEY = 'study_planner_token'
const USER_KEY = 'study_planner_user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    const saved = sessionStorage.getItem(TOKEN_KEY)
    if (saved) setHttpClientToken(saved)
    return saved
  })

  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = sessionStorage.getItem(USER_KEY)
      return saved ? (JSON.parse(saved) as User) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    setHttpClientToken(accessToken)
    if (accessToken) {
      sessionStorage.setItem(TOKEN_KEY, accessToken)
    } else {
      sessionStorage.removeItem(TOKEN_KEY)
    }
  }, [accessToken])

  useEffect(() => {
    if (user) {
      sessionStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
      sessionStorage.removeItem(USER_KEY)
    }
  }, [user])

  const login = async (credentials: LoginFormData) => {
    const authData = await authRepository.login(credentials)
    setHttpClientToken(authData.accessToken)
    setAccessToken(authData.accessToken)

    // Отримуємо актуальний профіль через GET /auth/me з Authorization: Bearer <token>
    const profile = await authRepository.getMe()
    setUser(profile)
  }

  const logout = () => {
    setHttpClientToken(null)
    setAccessToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}