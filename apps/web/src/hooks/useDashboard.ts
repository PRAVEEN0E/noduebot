import { useQuery } from '@tanstack/react-query'
import { DashboardData } from '../types'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'

export function useDashboard() {
  const { authFetch, user } = useAuth()
  return useQuery({
    queryKey: ['dashboard', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<DashboardData> => {
      const res = await authFetch(apiUrl('/api/dashboard'))
      if (!res.ok) throw new Error('Dashboard fetch failed')
      return res.json()
    },
    staleTime: 30_000,
    retry: 2,
  })
}
