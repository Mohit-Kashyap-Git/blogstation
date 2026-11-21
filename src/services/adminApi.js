import { ExecutionMethod } from 'appwrite'
import { appwriteConfig, functions } from '../lib/appwrite'

// Calls the admin-api Function and returns its `data`.
// createExecution doesn't throw when the Function answers 401/403/500, it just
// reports the status code. So we turn those into errors ourselves.
async function callAdminApi(action, params = {}) {
  const execution = await functions.createExecution({
    functionId: appwriteConfig.adminFunctionId,
    body: JSON.stringify({ action, ...params }),
    async: false, // wait for the answer
    path: '/',
    method: ExecutionMethod.POST,
    headers: { 'Content-Type': 'application/json' },
  })

  let payload = null
  try {
    payload = JSON.parse(execution.responseBody)
  } catch {
    // Not JSON: treated as a failure below.
  }

  const status = execution.responseStatusCode
  if (status >= 200 && status < 300 && payload?.ok) return payload.data

  throw Object.assign(new Error(payload?.message ?? 'Admin request failed.'), {
    code: status || 500,
    type: 'admin_api_error',
  })
}

export async function getUserCount() {
  const { total } = await callAdminApi('listUsers', { limit: 1 })
  return total
}

export function listUsers({ search = '', page = 1, pageSize }) {
  return callAdminApi('listUsers', { search, limit: pageSize, offset: (page - 1) * pageSize })
}

export function setUserBlocked(userId, blocked) {
  return callAdminApi('setUserStatus', { userId, blocked })
}

export function unpublishPost(postId) {
  return callAdminApi('unpublishPost', { postId })
}