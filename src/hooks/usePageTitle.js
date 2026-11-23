import { useEffect } from 'react'
import { APP_NAME } from '../utils/constants'

// usePageTitle('All blogs') -> "All blogs | BlogStation". With no title: "BlogStation".
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
  }, [title])
}