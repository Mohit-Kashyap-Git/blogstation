import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'
import { requestPasswordRecovery } from '../services/authService'
import { getErrorMessage } from '../utils/appwriteErrors'
import { emailRules } from '../utils/validation'

function ForgotPassword() {
  usePageTitle('Reset your password')
  const [sentTo, setSentTo] = useState(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' }, mode: 'onTouched' })

  async function onSubmit({ email }) {
    try {
      await requestPasswordRecovery(email)
      setSentTo(email)
    } catch (error) {
      console.error(error)
      setError('root.serverError', { message: getErrorMessage(error) })
    }
  }

  if (sentTo) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          If an account exists for <span className="font-medium">{sentTo}</span>, we've sent a link to
          reset the password. It may take a minute, and it can land in your spam folder.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button to="/login" className="flex-1">Back to log in</Button>
          <Button variant="secondary" className="flex-1" onClick={() => setSentTo(null)}>
            Try another email
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Forgot your password?</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Enter your email and we'll send you a link to choose a new one.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        {errors.root?.serverError && <Alert>{errors.root.serverError.message}</Alert>}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', emailRules)}
        />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Sending...' : 'Send reset link'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Log in
        </Link>
      </p>
    </div>
  )
}

export default ForgotPassword