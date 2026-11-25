import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import ErrorBoundary from '../components/ErrorBoundary'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import PageLoader from '../components/ui/PageLoader'
import VerifyEmailBanner from '../components/VerifyEmailBanner'

function MainLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>
      <Navbar />
      <VerifyEmailBanner />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* The key resets the error boundary when the user navigates to another page. */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout