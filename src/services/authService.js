import { ID } from 'appwrite'
import { account } from '../lib/appwrite'
import { ADMIN_LABEL } from '../utils/constants'

// Appwrite returns many fields. We keep only what the UI needs.
function toUser(appwriteUser) {
  return {
    id: appwriteUser.$id,
    name: appwriteUser.name,
    email: appwriteUser.email,
    joinedAt: appwriteUser.$createdAt,
    isAdmin: appwriteUser.labels?.includes(ADMIN_LABEL) ?? false,
    isEmailVerified: appwriteUser.emailVerification === true,
  }
}

export async function register({ name, email, password }) {
  await account.create({ userId: ID.unique(), email, password, name })
  // Creating an account does not log you in, so we start a session right after.
  await account.createEmailPasswordSession({ email, password })
  // Best effort: a failed email shouldn't undo the signup. The banner offers a resend.
  await sendVerificationEmail().catch((error) => console.error(error))
  return toUser(await account.get())
}

export async function login({ email, password }) {
  await account.createEmailPasswordSession({ email, password })
  return toUser(await account.get())
}

export async function logout() {
  try {
    await account.deleteSession({ sessionId: 'current' })
  } catch (error) {
    // 401 means the session was already gone, which is the result we wanted.
    if (error.code !== 401) throw error
  }
}

// Returns the logged-in user, or null for guests.
export async function getCurrentUser() {
  try {
    return toUser(await account.get())
  } catch (error) {
    if (error.code === 401) return null
    throw error
  }
}

export async function updateName(name) {
  return toUser(await account.updateName({ name }))
}

// Appwrite checks the current password server-side and applies your password policy.
export async function changePassword({ currentPassword, newPassword }) {
  await account.updatePassword({ password: newPassword, oldPassword: currentPassword })
}

// True unless Appwrite explicitly says there is no session (401).
// A network error doesn't prove the session ended, so it counts as "still active".
export async function isSessionActive() {
  try {
    await account.get()
    return true
  } catch (error) {
    return error.code !== 401
  }
}

// Emails the user a link to /reset-password. Resolves even if no account exists
// for this email, so the screen can't be used to find out who has an account.
export async function requestPasswordRecovery(email) {
  try {
    await account.createRecovery({ email, url: `${window.location.origin}/reset-password` })
  } catch (error) {
    if (error.code === 404) return
    throw error
  }
}

export async function completePasswordRecovery({ userId, secret, password }) {
  await account.updateRecovery({ userId, secret, password })
}

// Needs a session. Appwrite emails a link to /verify-email.
export async function sendVerificationEmail() {
  await account.createVerification({ url: `${window.location.origin}/verify-email` })
}

// The secret in the link is single-use.
export async function confirmEmailVerification({ userId, secret }) {
  await account.updateVerification({ userId, secret })
}