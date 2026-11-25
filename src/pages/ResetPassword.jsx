import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useToast } from '../hooks/useToast'
import { usePageTitle } from '../hooks/usePageTitle'
import { completePasswordRecovery } from '../services/authService'
import { getRecoveryErrorMessage } from '../utils/authErrors'
import { confirmPasswordRules, newPasswordRules } from '../utils/validation'

function ResetPassword() {
  usePageTitle('Choose a new password')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()

  // Appwrite puts these in the link it emails. The secret is single-use.
  const userId = searchParams.get('userId')
  const secret = searchParams.get('secret')

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { password: '', confirmPassword: '' }, mode: 'onTouched' })

  async function onSubmit({ password }) {
    try {
      await completePasswordRecovery({ userId, secret, password })
      toast.success('Your password has been changed. Log in with your new password.')
      navigate('/login', { replace: true })
    } catch (error) {
      console.error(error)
      setError('root.serverError', { message: getRecoveryErrorMessage(error) })
    }
  }

  if (!userId || !secret) {
    return (
      <div>
        <h1 className="text-2xl font-bold">This link isn't valid</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The reset link is incomplete or has already been used.
        </p>
        <Button to="/forgot-password" className="mt-6 w-full">Request a new link</Button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Choose a new password</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Pick a strong password you haven't used before.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        {errors.root?.serverError && <Alert>{errors.root.serverError.message}</Alert>}

        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', newPasswordRules)}
        />

        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', confirmPasswordRules(() => getValues('password')))}
        />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Saving...' : 'Change password'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Link not working?{' '}
        <Link to="/forgot-password" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Request a new one
        </Link>
      </p>
    </div>
  )
}

export default ResetPassword