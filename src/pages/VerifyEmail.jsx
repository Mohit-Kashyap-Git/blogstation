import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router'
import Button from '../components/ui/Button'
import { refreshUser, selectIsAuthenticated } from '../features/auth/authSlice'
import { usePageTitle } from '../hooks/usePageTitle'
import { useResendVerification } from '../hooks/useResendVerification'
import { confirmEmailVerification } from '../services/authService'

function VerifyEmail() {
  usePageTitle('Verify your email')
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const { resend, isSending } = useResendVerification()

  // Appwrite puts these in the link it emails. The secret is single-use.
  const userId = searchParams.get('userId')
  const secret = searchParams.get('secret')
  const hasParams = Boolean(userId && secret)

  const [status, setStatus] = useState(hasParams ? 'verifying' : 'invalid')
  const startedRef = useRef(false)

  useEffect(() => {
    // Only try once: the secret is single-use, and in development React
    // runs effects twice, which would make the second attempt fail.
    if (!hasParams || startedRef.current) return
    startedRef.current = true

    confirmEmailVerification({ userId, secret })
      .then(() => {
        setStatus('success')
        dispatch(refreshUser()) // so the banner disappears without a reload
      })
      .catch((error) => {
        console.error(error)
        setStatus('invalid')
      })
  }, [hasParams, userId, secret, dispatch])

  if (status === 'verifying') {
    return (
      <div role="status" className="py-4 text-center">
        <h1 className="text-2xl font-bold">Verifying your email...</h1>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div>
        <h1 className="text-2xl font-bold">Email verified</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Thanks! Your email address is confirmed.
        </p>
        <Button to={isAuthenticated ? '/dashboard' : '/login'} className="mt-6 w-full">
          {isAuthenticated ? 'Continue' : 'Log in'}
        </Button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">This link isn't valid</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The verification link has expired or was already used.
      </p>
      {isAuthenticated ? (
        <Button className="mt-6 w-full" disabled={isSending} onClick={resend}>
          {isSending ? 'Sending...' : 'Send a new link'}
        </Button>
      ) : (
        <Button to="/login" className="mt-6 w-full">Log in to request a new link</Button>
      )}
    </div>
  )
}

export default VerifyEmail