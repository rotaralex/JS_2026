import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router'
import { loginSchema, type LoginFormData } from '../schemas/authSchema'
import { useAuth } from '../hooks/useAuth'
import { useTaskContext } from '../hooks/useTaskContext'

export default function LoginPage() {
  const { login } = useAuth()
  const { showToast } = useTaskContext()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState<string | null>(null)

  const from = (location.state as { from?: string } | null)?.from || '/tasks'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const fillDemoCredentials = () => {
    setValue('username', 'emilys', { shouldValidate: true })
    setValue('password', 'emilyspass', { shouldValidate: true })
  }

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null)
    try {
      await login(data)
      showToast(`Вітаємо, ${data.username}!`)
      navigate(from, { replace: true })
    } catch (err) {
      setServerError((err as Error).message || 'Невірний логін або пароль')
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Вхід у Study Planner</h2>
        <p className="auth-subtitle">Авторизуйтесь для створення та редагування завдань</p>

        <div className="demo-hint">
          <span>Тестові дані DummyJSON: <strong>emilys</strong> / <strong>emilyspass</strong></span>
          <button type="button" className="fill-demo-btn" onClick={fillDemoCredentials}>
            Підставити
          </button>
        </div>

        {serverError && <div className="auth-error-banner">{serverError}</div>}

        <form className="dialog-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="emilys"
              disabled={isSubmitting}
              {...register('username')}
            />
            {errors.username && (
              <span className="field-error">{errors.username.message}</span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••"
              disabled={isSubmitting}
              {...register('password')}
            />
            {errors.password && (
              <span className="field-error">{errors.password.message}</span>
            )}
          </div>

          <button type="submit" className="primary-btn full-width" disabled={isSubmitting}>
            {isSubmitting ? 'Вхід...' : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  )
}