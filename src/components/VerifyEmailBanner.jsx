import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectIsEmailVerified } from '../features/auth/authSlice'
import { useResendVerification } from '../hooks/useResendVerification'
import Button from './ui/Button'
import Container from './ui/Container'

function VerifyEmailBanner() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isVerified = useSelector(selectIsEmailVerified)
  const { resend, isSending } = useResendVerification()

  if (!isAuthenticated || isVerified) return null

  return (
    <div className="border-b border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <Container className="flex flex-col gap-2 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p>Please verify your email address to write posts. We sent you a link.</p>
        <Button variant="secondary" size="sm" disabled={isSending} onClick={resend} className="self-start">
          {isSending ? 'Sending...' : 'Resend email'}
        </Button>
      </Container>
    </div>
  )
}

export default VerifyEmailBanner