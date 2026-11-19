import { useCallback } from 'react'
import { listUsers } from '../services/adminApi'
import { useAsync } from './useAsync'

const EMPTY = []

export function useAdminUsers({ page = 1, pageSize, search = '' }) {
  const fetchUsers = useCallback(
    () => listUsers({ search, page, pageSize }),
    [search, page, pageSize]
  )
  const { data, isLoading, error, retry } = useAsync(fetchUsers)

  return { users: data?.users ?? EMPTY, total: data?.total ?? 0, isLoading, error, retry }
}