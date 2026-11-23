import { lazy } from 'react'
import { useSelector } from 'react-redux'
import { selectIsAdmin } from '../features/auth/authSlice'
import NotFound from '../pages/NotFound'

// Only admins ever download this chunk. Suspense and the error boundary live in MainLayout.
const AdminRoutes = lazy(() => import('./AdminRoutes'))

// Must be nested inside <ProtectedRoute />, which handles loading and login.
function AdminRoute() {
  const isAdmin = useSelector(selectIsAdmin)

  // Regular users see the same page as for an unknown URL,
  // so the existence of /admin isn't advertised to them.
  return isAdmin ? <AdminRoutes /> : <NotFound />
}

export default AdminRoute