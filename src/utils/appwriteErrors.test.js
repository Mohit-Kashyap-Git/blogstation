import { describe, expect, it } from 'vitest'
import { getErrorMessage } from './appwriteErrors'

describe('getErrorMessage', () => {
  it('describes a network failure (code 0) as a connection problem', () => {
    expect(getErrorMessage({ code: 0 })).toMatch(/reach the server/i)
  })

  it('has defaults for common status codes', () => {
    expect(getErrorMessage({ code: 401 })).toMatch(/session has expired/i)
    expect(getErrorMessage({ code: 403 })).toMatch(/permission/i)
    expect(getErrorMessage({ code: 429 })).toMatch(/too many requests/i)
  })

  it('prefers an override by error type over one by code', () => {
    const error = { type: 'user_blocked', code: 401 }
    expect(getErrorMessage(error, { user_blocked: 'Blocked.', 401: 'Unauthorized.' })).toBe('Blocked.')
  })

  it('prefers an override by code over the default', () => {
    expect(getErrorMessage({ code: 401 }, { 401: 'Custom.' })).toBe('Custom.')
  })

  it('falls back to a generic message for anything unknown', () => {
    expect(getErrorMessage({ code: 500 })).toMatch(/something went wrong/i)
    expect(getErrorMessage(undefined)).toMatch(/something went wrong/i)
  })
})