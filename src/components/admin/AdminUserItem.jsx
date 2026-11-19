import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { formatDate } from '../../utils/formatDate'

function AdminUserItem({ user, isSelf, isBusy, onBlock, onUnblock }) {
  // Admins and yourself can't be restricted. The Function enforces this too.
  const canRestrict = !user.isAdmin && !isSelf
  const label = user.name || user.email

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200"
            aria-hidden="true"
          >
            {label.charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-semibold">{user.name || 'Unnamed user'}</p>
              {isSelf && <Badge tone="neutral">You</Badge>}
              {user.isAdmin && <Badge>Admin</Badge>}
              {!user.isActive && <Badge tone="danger">Blocked</Badge>}
            </div>
            <p className="truncate text-sm text-slate-600 dark:text-slate-400">{user.email}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Joined <time dateTime={user.registeredAt}>{formatDate(user.registeredAt)}</time>
              {' · '}
              {user.lastActiveAt ? (
                <>Last active <time dateTime={user.lastActiveAt}>{formatDate(user.lastActiveAt)}</time></>
              ) : (
                'Never active'
              )}
            </p>
          </div>
        </div>

        {canRestrict &&
          (user.isActive ? (
            <Button variant="dangerGhost" size="sm" disabled={isBusy} onClick={() => onBlock(user)}>
              Block
            </Button>
          ) : (
            <Button variant="secondary" size="sm" disabled={isBusy} onClick={() => onUnblock(user)}>
              Unblock
            </Button>
          ))}
      </div>
    </li>
  )
}

export default AdminUserItem