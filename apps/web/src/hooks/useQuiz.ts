import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export interface QuizQuestion {
  id: string
  questionText: string
  options: string[]
  topic: string
  difficulty: string
}

export interface QuizGenerateResponse {
  mockTestId: string
  subjectCode: string
  subjectName: string
  totalQ: number
  questions: QuizQuestion[]
}

export interface QuizSubmitAnswer {
  questionId: string
  answer: number
}

export interface QuizResultQuestion {
  id: string
  questionText: string
  options: string[]
  correctAnswer: number
  studentAnswer: number | null
  isCorrect: boolean | null
  explanation: string
  topic: string
  difficulty: string
}

export interface QuizSubmitResponse {
  mockTestId: string
  score: number
  maxScore: number
  percentage: number
  timeTaken: number
  questions: QuizResultQuestion[]
}

export interface QuizHistoryEntry {
  id: string
  subjectCode: string
  subjectName: string
  score: number
  maxScore: number
  percentage: number
  timeTaken: number
  weakTopics: string[]
  createdAt: string
}

export interface QuizFullResult extends QuizSubmitResponse {
  subjectCode: string
  subjectName: string
  weakTopics: string[]
  createdAt: string
}

export function useGenerateQuiz() {
  const { authFetch } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (options: { subjectCode: string; count: number; difficulty: string }): Promise<QuizGenerateResponse> => {
      const res = await authFetch(apiUrl('/api/quiz/generate'), {
        method: 'POST',
        body: JSON.stringify(options),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to generate quiz')
      }
      return res.json()
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['quiz-active', data.mockTestId], data)
    },
  })
}

export function useSubmitQuiz() {
  const { authFetch } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      mockTestId,
      answers,
    }: {
      mockTestId: string
      answers: QuizSubmitAnswer[]
    }): Promise<QuizSubmitResponse> => {
      const res = await authFetch(apiUrl('/api/quiz/submit'), {
        method: 'POST',
        body: JSON.stringify({ mockTestId, answers }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to submit quiz')
      }
      return res.json()
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['quiz-history'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      navigate(`/quiz/${data.mockTestId}`)
    },
  })
}

export function useQuizHistory(studentId: string | undefined) {
  const { authFetch } = useAuth()
  return useQuery({
    queryKey: ['quiz-history', studentId],
    queryFn: async (): Promise<QuizHistoryEntry[]> => {
      const res = await authFetch(apiUrl(`/api/quiz/history/${studentId}`))
      if (!res.ok) throw new Error('Quiz history fetch failed')
      return res.json()
    },
    staleTime: 30_000,
    enabled: !!studentId,
  })
}

export function useQuizResult(mockTestId: string | undefined) {
  const { authFetch, user } = useAuth()
  return useQuery({
    queryKey: ['quiz-result', user?.id, mockTestId],
    queryFn: async (): Promise<QuizFullResult> => {
      const res = await authFetch(apiUrl(`/api/quiz/${mockTestId}`))
      if (!res.ok) throw new Error('Quiz result fetch failed')
      return res.json()
    },
    staleTime: Infinity,
    enabled: !!mockTestId,
  })
}
