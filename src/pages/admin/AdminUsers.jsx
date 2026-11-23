import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router'
import AdminUserItem from '../../components/admin/AdminUserItem'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import PageLoader from '../../components/ui/PageLoader'
import Pagination from '../../components/ui/Pagination'
import { selectUser } from '../../features/auth/authSlice'
import { useAdminUsers } from '../../hooks/useAdminUsers'
import { useSessionExpiry } from '../../hooks/useSessionExpiry'
import { useToast } from '../../hooks/useToast'
import { setUserBlocked } from '../../services/adminApi'
import { getAdminErrorMessage } from '../../utils/adminErrors'
import { USERS_PER_PAGE } from '../../utils/constants'
import { usePageTitle } from '../../hooks/usePageTitle'

function AdminUsers() {
  usePageTitle('Admin: Users')
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const currentUser = useSelector(selectUser)
  const toast = useToast()
  const handleSessionError = useSessionExpiry()
  const { users, total, isLoading, error, retry } = useAdminUsers({
    page,
    pageSize: USERS_PER_PAGE,
    search: query.trim(),
  })

  const [busyId, setBusyId] = useState(null)
  const [userToBlock, setUserToBlock] = useState(null)

  const totalPages = Math.max(1, Math.ceil(total / USERS_PER_PAGE))

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams)
    if (!('page' in changes)) next.delete('page')
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setSearchParams(next)
  }

  function handleSearch(event) {
    event.preventDefault()
    updateParams({ q: new FormData(event.currentTarget).get('q').trim() })
  }

  function handlePageChange(newPage) {
    updateParams({ page: newPage > 1 ? String(newPage) : '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function changeBlocked(user, blocked) {
    setBusyId(user.id)
    try {
      await setUserBlocked(user.id, blocked)
      toast.success(blocked ? 'User blocked.' : 'User unblocked.')
      retry()
    } catch (err) {
      console.error(err)
      if (!(await handleSessionError(err))) toast.error(getAdminErrorMessage(err))
    } finally {
      setBusyId(null)
      setUserToBlock(null)
    }
  }

  function renderResults() {
    if (isLoading && users.length === 0) return <PageLoader />

    if (error) return <ErrorState title="Couldn't load users" message={error} onRetry={retry} />

    if (users.length === 0) {
      return page > 1 ? (
        <EmptyState
          title="No users on this page"
          action={<Button variant="secondary" onClick={() => handlePageChange(1)}>Go to first page</Button>}
        />
      ) : (
        <EmptyState
          title="No users found"
          description="Try a different search."
          action={<Button variant="secondary" onClick={() => setSearchParams({})}>Clear search</Button>}
        />
      )
    }

    return (
      <div className={isLoading ? 'opacity-60 transition-opacity' : ''}>
        <ul className="space-y-4">
          {users.map((user) => (
            <AdminUserItem
              key={user.id}
              user={user}
              isSelf={user.id === currentUser.id}
              isBusy={busyId === user.id}
              onBlock={setUserToBlock}
              onUnblock={(target) => changeBlocked(target, false)}
            />
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Users</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">View accounts and block or unblock them.</p>

      <form key={query} onSubmit={handleSearch} role="search" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="admin-user-search" className="sr-only">Search users</label>
        <input
          id="admin-user-search"
          name="q"
          type="search"
          maxLength={100}
          defaultValue={query}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900"
        />
        <Button type="submit">Search</Button>
      </form>

      <p className="mt-6 h-5 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
        {!isLoading && !error && `${total} ${total === 1 ? 'user' : 'users'} found`}
      </p>

      <div className="mt-4">{renderResults()}</div>

      <ConfirmDialog
        open={userToBlock !== null}
        title="Block this user?"
        description={`${userToBlock?.name || userToBlock?.email || 'This user'} will be logged out and can't log in until you unblock them. Their published posts stay online.`}
        confirmLabel="Block"
        busyLabel="Blocking..."
        isLoading={userToBlock !== null && busyId === userToBlock.id}
        onConfirm={() => changeBlocked(userToBlock, true)}
        onCancel={() => setUserToBlock(null)}
      />
    </div>
  )
}

export default AdminUsers