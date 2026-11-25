import { configureStore } from '@reduxjs/toolkit'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Replaces the real service (which talks to Appwrite) before the slice imports it.
vi.mock('../../services/authService', () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updateName: vi.fn(),
}))

import * as authService from '../../services/authService'
import authReducer, {
  initializeAuth,
  loginUser,
  logoutUser,
  refreshUser,
  selectIsAdmin,
  selectIsAuthenticated,
  sessionExpired,
} from './authSlice'

const user = { id: 'u1', name: 'Ada', email: 'ada@example.com', isAdmin: false }
const credentials = { email: 'ada@example.com', password: 'secret123' }

const createStore = () => configureStore({ reducer: { auth: authReducer } })

beforeEach(() => {
  vi.resetAllMocks()
})

describe('authSlice', () => {
  it('starts initializing, with no user', () => {
    expect(createStore().getState().auth).toEqual({ user: null, isInitializing: true })
  })

  it('stores the user and finishes initializing after a session check', async () => {
    authService.getCurrentUser.mockResolvedValue(user)
    const store = createStore()
    await store.dispatch(initializeAuth())
    expect(store.getState().auth).toEqual({ user, isInitializing: false })
  })

  it('treats a failed session check as logged out, and still finishes initializing', async () => {
    authService.getCurrentUser.mockRejectedValue({ code: 0 })
    const store = createStore()
    await store.dispatch(initializeAuth())
    expect(store.getState().auth).toEqual({ user: null, isInitializing: false })
  })

  it('stores the user after a successful login', async () => {
    authService.login.mockResolvedValue(user)
    const store = createStore()
    await store.dispatch(loginUser(credentials))
    expect(store.getState().auth.user).toEqual(user)
    expect(authService.login).toHaveBeenCalledWith(credentials)
  })

  it('rejects a failed login with a friendly message and no user', async () => {
    authService.login.mockRejectedValue({ code: 401 })
    const store = createStore()
    const result = await store.dispatch(loginUser(credentials))
    expect(result.meta.requestStatus).toBe('rejected')
    expect(result.payload).toBe('Invalid email or password.')
    expect(store.getState().auth.user).toBeNull()
  })

  it('throws the friendly message when unwrapped, as the pages rely on', async () => {
    authService.login.mockRejectedValue({ code: 401 })
    await expect(createStore().dispatch(loginUser(credentials)).unwrap()).rejects.toBe('Invalid email or password.')
  })

  it('clears the user after logout', async () => {
    authService.login.mockResolvedValue(user)
    authService.logout.mockResolvedValue(undefined)
    const store = createStore()
    await store.dispatch(loginUser(credentials))
    await store.dispatch(logoutUser())
    expect(store.getState().auth.user).toBeNull()
  })

  it('keeps the user logged in when logout fails', async () => {
    authService.login.mockResolvedValue(user)
    authService.logout.mockRejectedValue({ code: 0 })
    const store = createStore()
    await store.dispatch(loginUser(credentials))
    await store.dispatch(logoutUser())
    expect(store.getState().auth.user).toEqual(user)
  })

  it('clears the user when the session has expired', async () => {
    authService.login.mockResolvedValue(user)
    const store = createStore()
    await store.dispatch(loginUser(credentials))
    store.dispatch(sessionExpired())
    expect(store.getState().auth.user).toBeNull()
  })

  it('updates the user on refresh, and ignores a failed refresh', async () => {
    authService.login.mockResolvedValue(user)
    const store = createStore()
    await store.dispatch(loginUser(credentials))

    authService.getCurrentUser.mockResolvedValue({ ...user, name: 'Ada L.' })
    await store.dispatch(refreshUser())
    expect(store.getState().auth.user.name).toBe('Ada L.')

    authService.getCurrentUser.mockRejectedValue({ code: 0 })
    await store.dispatch(refreshUser())
    expect(store.getState().auth.user.name).toBe('Ada L.')
  })

  it('exposes selectors for authentication and the admin role', () => {
    expect(selectIsAuthenticated({ auth: { user } })).toBe(true)
    expect(selectIsAuthenticated({ auth: { user: null } })).toBe(false)
    expect(selectIsAdmin({ auth: { user: { ...user, isAdmin: true } } })).toBe(true)
    expect(selectIsAdmin({ auth: { user } })).toBe(false)
    expect(selectIsAdmin({ auth: { user: null } })).toBe(false)
  })
})