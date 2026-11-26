import { createContext } from 'react'
import type { User } from '../types/task'
import type { LoginFormData } from '../schemas/authSchema'

export interface AuthContextType {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (credentials: LoginFormData) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)