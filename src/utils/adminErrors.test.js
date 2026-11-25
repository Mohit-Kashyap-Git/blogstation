import { describe, expect, it } from 'vitest'
import { getAdminErrorMessage } from './adminErrors'

const functionError = (code) =>
  Object.assign(new Error('Message from our Function'), { type: 'admin_api_error', code })

describe('getAdminErrorMessage', () => {
  it('shows messages written by our own Function for client-side problems', () => {
    expect(getAdminErrorMessage(functionError(403))).toBe('Message from our Function')
    expect(getAdminErrorMessage(functionError(409))).toBe('Message from our Function')
  })

  it('hides details of server failures', () => {
    expect(getAdminErrorMessage(functionError(500))).toMatch(/something went wrong/i)
  })

  it('uses the shared mapping for non-Function errors', () => {
    expect(getAdminErrorMessage({ code: 0 })).toMatch(/reach the server/i)
  })
})