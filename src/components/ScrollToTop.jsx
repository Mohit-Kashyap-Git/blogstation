import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Scrolls to the top when the *page* changes. Changing only the query string
// (search, filters, pagination) doesn't trigger it. Those handle scrolling themselves.
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default ScrollToTop