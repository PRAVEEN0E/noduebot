import { useQuery } from '@tanstack/react-query'
import { SubjectData } from '../types'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'

export function useSubject(subjectId: string) {
  const { authFetch, user } = useAuth()
  return useQuery({
    queryKey: ['subject', user?.id, subjectId],
    enabled: !!user,
    queryFn: async (): Promise<SubjectData> => {
      const res = await authFetch(apiUrl(`/api/subjects/${encodeURIComponent(subjectId)}`))
      if (!res.ok) throw new Error('Subject fetch failed')
      return res.json()
    },
    staleTime: 60_000,
  })
}
