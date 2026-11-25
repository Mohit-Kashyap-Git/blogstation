import { describe, expect, it } from 'vitest'
import {
  getAuthErrorMessage,
  getPasswordChangeErrorMessage,
  getRecoveryErrorMessage,
} from './authErrors'

describe('getAuthErrorMessage', () => {
  it('passes validation messages (400) through unchanged', () => {
    expect(getAuthErrorMessage({ code: 400, message: 'Password is too common.' })).toBe('Password is too common.')
  })

  it('does not reveal whether the email or the password was wrong', () => {
    expect(getAuthErrorMessage({ code: 401 })).toBe('Invalid email or password.')
  })

  it('explains duplicate accounts and blocked accounts', () => {
    expect(getAuthErrorMessage({ code: 409 })).toBe('An account with this email already exists.')
    expect(getAuthErrorMessage({ type: 'user_blocked', code: 401 })).toBe('This account has been suspended.')
  })

  it('handles an existing session and network failures', () => {
    expect(getAuthErrorMessage({ type: 'user_session_already_exists', code: 401 })).toBe('You are already logged in.')
    expect(getAuthErrorMessage({ code: 0 })).toMatch(/reach the server/i)
  })
})

describe('getPasswordChangeErrorMessage', () => {
  it('treats a 401 as a wrong current password', () => {
    expect(getPasswordChangeErrorMessage({ code: 401 })).toBe('Your current password is incorrect.')
  })
})

describe('getRecoveryErrorMessage', () => {
  it('treats a 401 as a bad or expired reset link', () => {
    expect(getRecoveryErrorMessage({ code: 401 })).toMatch(/invalid or has expired/i)
    expect(getRecoveryErrorMessage({ type: 'user_invalid_token', code: 401 })).toMatch(/invalid or has expired/i)
  })

  it('passes password-policy messages (400) through', () => {
    expect(getRecoveryErrorMessage({ code: 400, message: 'Password is too short.' })).toBe('Password is too short.')
  })
})