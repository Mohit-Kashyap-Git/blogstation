import { useState } from 'react'
import { sendVerificationEmail } from '../services/authService'
import { getErrorMessage } from '../utils/appwriteErrors'
import { useToast } from './useToast'

// Shared by the banner, the verify page, and the "verify to write" screen.
export function useResendVerification() {
  const toast = useToast()
  const [isSending, setIsSending] = useState(false)

  async function resend() {
    setIsSending(true)
    try {
      await sendVerificationEmail()
      toast.success('Verification email sent. Check your inbox and spam folder.')
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error))
    } finally {
      setIsSending(false)
    }
  }

  return { resend, isSending }
}