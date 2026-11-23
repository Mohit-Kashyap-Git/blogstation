import { Route, Routes } from 'react-router'
import AdminLayout from '../layouts/AdminLayout'
import AdminCategories from '../pages/admin/AdminCategories'
import AdminEditPost from '../pages/admin/AdminEditPost'
import AdminOverview from '../pages/admin/AdminOverview'
import AdminPosts from '../pages/admin/AdminPosts'
import AdminUsers from '../pages/admin/AdminUsers'
import NotFound from '../pages/NotFound'

// Mounted at /admin/*, so these paths are relative to /admin.
function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="posts" element={<AdminPosts />} />
        <Route path="posts/:postId/edit" element={<AdminEditPost />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default AdminRoutes