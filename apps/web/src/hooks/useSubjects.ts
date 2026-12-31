import { useQuery } from '@tanstack/react-query'
import { SubjectsData } from '../types'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'

export function useSubjects() {
  const { authFetch, user } = useAuth()
  return useQuery({
    queryKey: ['subjects', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<SubjectsData> => {
      const res = await authFetch(apiUrl('/api/subjects'))
      if (!res.ok) throw new Error('Subjects fetch failed')
      return res.json()
    },
    staleTime: 60_000,
  })
}
