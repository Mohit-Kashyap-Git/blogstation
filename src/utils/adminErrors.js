import { getErrorMessage } from './appwriteErrors'

// Messages written by our own Function are safe to show to the admin.
// Anything else (500s, network errors, expired sessions) uses the generic messages.
export function getAdminErrorMessage(error) {
  if (error?.type === 'admin_api_error' && [400, 403, 404, 409].includes(error.code)) {
    return error.message
  }
  return getErrorMessage(error)
}