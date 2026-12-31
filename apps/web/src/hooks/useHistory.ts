import { useCallback, useEffect, useState } from 'react'
import { HistoryEntry } from '../types'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'

const PAGE_SIZE = 10

interface HistoryPageResponse {
  items: HistoryEntry[]
  page: number
  limit: number
  hasMore: boolean
  nextCursor: string | null
}

/**
 * Paginated history. Cursor-based (createdAt) so new recommendations
 * arriving mid-browse do not re-shuffle pages.
 */
export function useHistory() {
  const { authFetch } = useAuth()
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isError, setIsError] = useState(false)

  const fetchPage = useCallback(
    async (cursor: string | null) => {
      setIsError(false)
      try {
        const res = await authFetch(apiUrl(`/api/recommendations?page=1&limit=${PAGE_SIZE}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`))
        if (!res.ok) throw new Error('History fetch failed')
        const data = (await res.json()) as HistoryPageResponse
        setEntries((prev) => {
          const seen = new Set(prev.map((e) => e.id))
          return [...prev, ...data.items.filter((e) => !seen.has(e.id))]
        })
        setNextCursor(data.nextCursor)
        setHasMore(data.hasMore && data.nextCursor != null)
      } catch {
        setIsError(true)
      }
    },
    [authFetch],
  )

  const loadMore = useCallback(async () => {
    if (nextCursor == null || isLoadingMore) return
    setIsLoadingMore(true)
    await fetchPage(nextCursor)
    setIsLoadingMore(false)
  }, [fetchPage, nextCursor, isLoadingMore])

  const refresh = useCallback(async () => {
    setEntries([])
    setNextCursor(null)
    setHasMore(false)
    setIsLoading(true)
    await fetchPage(null)
    setIsLoading(false)
  }, [fetchPage])

  // Load the first page on mount.
  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    entries,
    hasMore,
    isLoading,
    isLoadingMore,
    isError,
    loadMore,
    refresh,
  }
}
