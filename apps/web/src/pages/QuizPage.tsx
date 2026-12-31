import { useState, useEffect, useCallback, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useGenerateQuiz, useSubmitQuiz, useQuizHistory } from '../hooks/useQuiz'
import { useSubjects } from '../hooks/useSubjects'
import type { QuizQuestion, QuizHistoryEntry } from '../hooks/useQuiz'

const DIFFICULTY_PRESETS = [
  { key: 'balanced', label: 'Balanced', mix: { EASY: 3, MEDIUM: 5, HARD: 2 } },
  { key: 'easy', label: 'Easy focus', mix: { EASY: 5, MEDIUM: 4, HARD: 1 } },
  { key: 'hard', label: 'Hard focus', mix: { EASY: 1, MEDIUM: 4, HARD: 5 } },
]

const COUNT_OPTIONS = [5, 10, 15]

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function scoreColor(pct: number): string {
  if (pct >= 75) return 'var(--q-accent)'
  if (pct >= 50) return 'var(--amber)'
  return 'var(--red)'
}

function BookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--q-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  )
}

function TopicPill({ topic, difficulty }: { topic: string; difficulty: string }) {
  return (
    <span style={{
      display: 'inline-block',
      fontSize: 10,
      background: 'var(--q-accent-bg)',
      color: 'var(--q-accent)',
      border: '1px solid var(--q-accent-dim)',
      borderRadius: 100,
      padding: '3px 10px',
      marginBottom: 12,
    }}>
      {topic} · {difficulty}
    </span>
  )
}

function QuizSelection({ onSelect }: { onSelect: (quiz: any) => void }) {
  const { user } = useAuth()
  const { data: subjectsData, isLoading: subjectsLoading, isError: subjectsError, refetch: refetchSubjects } = useSubjects()
  const { data: history } = useQuizHistory(user?.id)
  const generateQuiz = useGenerateQuiz()

  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [difficulty, setDifficulty] = useState('balanced')
  const [count, setCount] = useState(10)

  const enrolledSubjects = subjectsData?.subjects ?? []

  const lastScores: Record<string, QuizHistoryEntry> = {}
  if (history) {
    for (const h of history) {
      if (!lastScores[h.subjectCode]) lastScores[h.subjectCode] = h
    }
  }

  function handleGenerate() {
    if (!selectedSubject) return
    generateQuiz.mutate({ subjectCode: selectedSubject, count, difficulty }, {
      onSuccess: (data) => onSelect(data),
    })
  }

  return (
    <div className="quiz-selection" style={{ width: '100%', maxWidth: 1100, margin: '0 auto', padding: '48px 56px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--t0)', letterSpacing: '-0.01em' }}>Mock test</div>
        <div style={{ fontSize: 13, color: 'var(--t1)', marginTop: 4 }}>AI-generated questions targeting your weak areas</div>
      </div>

      {/* Inner content column */}
      <div style={{ width: 'min(100%, 760px)' }}>

        {/* Section: Enrolled subjects */}
        <div style={{ marginBottom: 32 }}>
          <div style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--q-accent)',
            marginBottom: 12,
          }}>
            Your enrolled subject
          </div>

          {subjectsLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2].map((i) => (
                <div key={i} style={{
                  height: 120,
                  borderRadius: 'var(--r-lg)',
                  background: 'var(--q-surface)',
                  border: '1px solid var(--q-border)',
                  animation: 'pulse 1.5s ease-in-out infinite',
                }} />
              ))}
            </div>
          )}

          {subjectsError && (
            <div style={{
              padding: 16,
              borderRadius: 'var(--r-lg)',
              background: 'var(--q-surface)',
              border: '1px solid rgba(248,113,113,0.2)',
            }}>
              <div style={{ fontSize: 13, color: 'var(--red)', marginBottom: 8 }}>
                Couldn't load your enrolled subjects.
              </div>
              <button
                onClick={() => refetchSubjects()}
                style={{
                  padding: '6px 16px',
                  borderRadius: 'var(--r)',
                  background: 'var(--q-surface2)',
                  border: '1px solid var(--q-border)',
                  color: 'var(--t0)',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui)',
                }}
              >
                Retry
              </button>
            </div>
          )}

          {!subjectsLoading && !subjectsError && enrolledSubjects.length === 0 && (
            <div style={{
              padding: 24,
              borderRadius: 'var(--r-lg)',
              background: 'var(--q-surface)',
              border: '1px solid var(--q-border)',
              fontSize: 13,
              color: 'var(--t2)',
            }}>
              No enrolled subjects found.
            </div>
          )}

          {!subjectsLoading && !subjectsError && enrolledSubjects.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {enrolledSubjects.map((s) => {
                const last = lastScores[s.code]
                const isSelected = selectedSubject === s.code
                return (
                  <button
                    key={s.code}
                    onClick={() => setSelectedSubject(s.code)}
                    style={{
                      position: 'relative',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      background: isSelected ? 'var(--q-accent-bg2)' : 'var(--q-surface)',
                      border: `1px solid ${isSelected ? 'var(--q-accent)' : 'var(--q-border)'}`,
                      borderRadius: 'var(--r-lg)',
                      padding: '18px 20px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'border-color 150ms, background 150ms, transform 150ms, box-shadow 150ms',
                      transform: isSelected ? 'translateY(-1px)' : 'none',
                      boxShadow: isSelected ? '0 0 0 1px var(--q-accent-dim), 0 2px 8px rgba(16,185,129,0.08)' : 'none',
                    }}
                    onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.borderColor = 'var(--q-border-hover)' }}
                    onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.borderColor = 'var(--q-border)' }}
                  >
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 'var(--r)',
                      background: isSelected ? 'var(--q-accent-bg)' : 'var(--q-surface2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <BookIcon size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontFamily: 'var(--font-data)',
                        fontSize: 11,
                        letterSpacing: '0.12em',
                        color: 'var(--q-accent)',
                        marginBottom: 4,
                        fontWeight: 500,
                      }}>
                        {s.code}
                      </div>
                      <div style={{
                        fontSize: 15,
                        fontWeight: 500,
                        color: 'var(--t0)',
                        lineHeight: 1.3,
                      }}>
                        {s.name}
                      </div>
                      {last && (
                        <div style={{
                          fontFamily: 'var(--font-data)',
                          fontSize: 12,
                          fontWeight: 500,
                          color: scoreColor(last.percentage),
                          marginTop: 4,
                        }}>
                          Last internal mark: {Math.round(last.percentage)}%
                        </div>
                      )}
                    </div>
                    <div style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: `2px solid ${isSelected ? 'var(--q-accent)' : 'var(--b2)'}`,
                      background: isSelected ? 'var(--q-accent)' : 'transparent',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {isSelected && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Difficulty */}
        <div style={{ marginBottom: 28 }}>
          <div style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--t2)',
            marginBottom: 12,
          }}>
            Difficulty
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {DIFFICULTY_PRESETS.map((d) => {
              const active = difficulty === d.key
              return (
                <button
                  key={d.key}
                  onClick={() => setDifficulty(d.key)}
                  style={{
                    padding: '0 20px',
                    height: 42,
                    borderRadius: 'var(--r)',
                    background: active ? 'var(--q-accent-bg2)' : 'var(--q-surface)',
                    border: `1px solid ${active ? 'var(--q-accent)' : 'var(--q-border)'}`,
                    color: active ? 'var(--q-accent)' : 'var(--t1)',
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-ui)',
                    transition: 'all 150ms',
                  }}
                  onMouseEnter={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--q-border-hover)'; e.currentTarget.style.color = 'var(--t0)' } }}
                  onMouseLeave={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--q-border)'; e.currentTarget.style.color = 'var(--t1)' } }}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Question count */}
        <div style={{ marginBottom: 36 }}>
          <div style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--t2)',
            marginBottom: 12,
          }}>
            Questions
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {COUNT_OPTIONS.map((c) => {
              const active = count === c
              return (
                <button
                  key={c}
                  onClick={() => setCount(c)}
                  style={{
                    minWidth: 56,
                    height: 42,
                    padding: '0 18px',
                    borderRadius: 'var(--r)',
                    background: active ? 'var(--q-accent-bg2)' : 'var(--q-surface)',
                    border: `1px solid ${active ? 'var(--q-accent)' : 'var(--q-border)'}`,
                    color: active ? 'var(--q-accent)' : 'var(--t1)',
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-data)',
                    transition: 'all 150ms',
                  }}
                  onMouseEnter={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--q-border-hover)'; e.currentTarget.style.color = 'var(--t0)' } }}
                  onMouseLeave={(e) => { if (!active) { e.currentTarget.style.borderColor = 'var(--q-border)'; e.currentTarget.style.color = 'var(--t1)' } }}
                >
                  {c}
                </button>
              )
            })}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={handleGenerate}
          disabled={!selectedSubject || generateQuiz.isPending}
          className="quiz-cta"
          style={{
            width: '100%',
            height: 52,
            background: 'var(--q-accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--r)',
            fontSize: 14,
            fontWeight: 600,
            cursor: selectedSubject && !generateQuiz.isPending ? 'pointer' : 'not-allowed',
            opacity: !selectedSubject || generateQuiz.isPending ? 0.35 : 1,
            fontFamily: 'var(--font-ui)',
            transition: 'background 150ms, opacity 150ms, transform 150ms, box-shadow 150ms',
            boxShadow: selectedSubject && !generateQuiz.isPending ? '0 2px 12px rgba(16,185,129,0.25)' : 'none',
            letterSpacing: '0.01em',
          }}
          onMouseEnter={(e) => {
            if (selectedSubject && !generateQuiz.isPending) {
              e.currentTarget.style.background = 'var(--q-accent-hover)'
              e.currentTarget.style.transform = 'translateY(-1px)'
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(16,185,129,0.3)'
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--q-accent)'
            e.currentTarget.style.transform = 'none'
            e.currentTarget.style.boxShadow = selectedSubject && !generateQuiz.isPending ? '0 2px 12px rgba(16,185,129,0.25)' : 'none'
          }}
        >
          {generateQuiz.isPending ? 'Generating questions...' : 'Generate test →'}
        </button>

        {generateQuiz.isError && (
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--red)' }}>
            {(generateQuiz.error as Error).message}
          </div>
        )}
      </div>
    </div>
  )
}

function QuizTaking({
  quiz,
  onSubmit,
}: {
  quiz: { mockTestId: string; subjectName: string; questions: QuizQuestion[]; totalQ: number; createdAt?: string }
  onSubmit: (answers: Record<string, number>, timeElapsed: number) => void
}) {
  const { user } = useAuth()
  const answerKey = `quiz-answers:${user!.id}:${quiz.mockTestId}`
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try { return JSON.parse(sessionStorage.getItem(answerKey) || '{}') } catch { return {} }
  })
  useEffect(() => { sessionStorage.setItem(answerKey, JSON.stringify(answers)) }, [answers, answerKey])
  const [currentQ, setCurrentQ] = useState(0)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)
  const startTime = useRef(quiz.createdAt ? new Date(quiz.createdAt).getTime() : Date.now())

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeElapsed(Math.floor((Date.now() - startTime.current) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const questions = quiz.questions
  const q = questions[currentQ]
  const answered = Object.keys(answers).length
  const isLast = currentQ === questions.length - 1

  function selectOption(questionId: string, optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  function handleSubmit() {
    setShowConfirm(false)
    onSubmit(answers, timeElapsed)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header bar */}
      <div className="quiz-taking-header" style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'var(--s1)',
        borderBottom: '1px solid var(--q-border)',
        padding: '14px 56px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 13, color: 'var(--t0)', fontWeight: 500 }}>Question {currentQ + 1} of {questions.length}</span>
        <span style={{ fontSize: 13, color: 'var(--t1)' }}>{quiz.subjectName}</span>
        <span style={{ fontSize: 13, fontFamily: 'var(--font-data)', color: 'var(--q-accent)', fontWeight: 500 }}>{formatTime(timeElapsed)}</span>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', height: 3, background: 'var(--q-border)' }}>
        <div style={{
          width: `${(answered / questions.length) * 100}%`,
          height: 3,
          background: 'var(--q-accent)',
          transition: 'width 300ms ease',
        }} />
      </div>

      {/* Question card */}
      <div className="quiz-taking-body" style={{ flex: 1, overflowY: 'auto', padding: '32px 56px 100px' }}>
        <div style={{
          width: 'min(100%, 760px)',
          background: 'var(--q-surface)',
          border: '1px solid var(--q-border)',
          borderRadius: 'var(--r-lg)',
          padding: 28,
        }}>
          <TopicPill topic={q.topic} difficulty={q.difficulty} />

          <div style={{ fontSize: 16, fontWeight: 400, color: 'var(--t0)', lineHeight: 1.65, marginBottom: 20 }}>
            {q.questionText}
          </div>

          {q.options.map((opt, i) => {
            const selected = answers[q.id] === i
            const letter = String.fromCharCode(65 + i)
            return (
              <button
                key={i}
                onClick={() => selectOption(q.id, i)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  background: selected ? 'var(--q-accent-bg2)' : 'var(--q-surface2)',
                  border: `1px solid ${selected ? 'var(--q-accent)' : 'var(--q-border)'}`,
                  borderRadius: 'var(--r)',
                  marginBottom: 8,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'border-color 150ms, background 150ms',
                }}
                onMouseEnter={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'var(--q-border-hover)'; e.currentTarget.style.background = 'var(--q-surface)' } }}
                onMouseLeave={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'var(--q-border)'; e.currentTarget.style.background = 'var(--q-surface2)' } }}
              >
                <span style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: selected ? 'var(--q-accent)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${selected ? 'var(--q-accent)' : 'var(--q-border)'}`,
                  color: selected ? '#fff' : 'var(--t2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontFamily: 'var(--font-data)',
                  fontWeight: 500,
                  flexShrink: 0,
                }}>
                  {letter}
                </span>
                <span style={{ fontSize: 14, color: 'var(--t0)' }}>{opt}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="quiz-taking-nav" style={{
        position: 'fixed',
        bottom: 0,
        left: 240,
        right: 0,
        background: 'var(--s1)',
        borderTop: '1px solid var(--q-border)',
        padding: '14px 56px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
      }}>
        <button
          onClick={() => setCurrentQ((c) => Math.max(0, c - 1))}
          disabled={currentQ === 0}
          style={{
            padding: '8px 16px',
            background: 'var(--q-surface)',
            border: '1px solid var(--q-border)',
            borderRadius: 'var(--r)',
            color: currentQ === 0 ? 'var(--t3)' : 'var(--t0)',
            fontSize: 13,
            cursor: currentQ === 0 ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--font-ui)',
            transition: 'border-color 150ms',
          }}
          onMouseEnter={(e) => { if (currentQ > 0) e.currentTarget.style.borderColor = 'var(--q-border-hover)' }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--q-border)' }}
        >
          ← Previous
        </button>

        <div style={{ display: 'flex', gap: 6, overflow: 'auto', maxWidth: 300 }}>
          {questions.map((question, i) => (
            <button
              key={question.id}
              onClick={() => setCurrentQ(i)}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                border: 'none',
                background: i === currentQ ? 'var(--q-accent)' : answers[question.id] !== undefined ? 'var(--q-accent-dim)' : 'var(--b2)',
                cursor: 'pointer',
                flexShrink: 0,
                boxShadow: i === currentQ ? '0 0 0 2px var(--s0), 0 0 0 4px var(--q-accent)' : 'none',
                transition: 'all 150ms',
              }}
            />
          ))}
        </div>

        {isLast ? (
          <button
            onClick={() => setShowConfirm(true)}
            style={{
              padding: '8px 20px',
              background: 'var(--q-accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              transition: 'background 150ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--q-accent-hover)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--q-accent)' }}
          >
            Submit test
          </button>
        ) : (
          <button
            onClick={() => setCurrentQ((c) => Math.min(questions.length - 1, c + 1))}
            style={{
              padding: '8px 16px',
              background: 'var(--q-surface)',
              border: '1px solid var(--q-border)',
              borderRadius: 'var(--r)',
              color: 'var(--t0)',
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              transition: 'border-color 150ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--q-border-hover)' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--q-border)' }}
          >
            Next →
          </button>
        )}
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <div style={{
            background: 'var(--q-surface)',
            border: '1px solid var(--q-border)',
            borderRadius: 'var(--r-lg)',
            padding: 28,
            maxWidth: 400,
            width: '90%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--t0)', marginBottom: 8 }}>Submit your test?</div>
            <div style={{ fontSize: 13, color: 'var(--t1)', marginBottom: 20 }}>
              {answered} of {questions.length} answered · Time: {formatTime(timeElapsed)}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => setShowConfirm(false)}
                style={{
                  padding: '8px 20px',
                  background: 'var(--q-surface2)',
                  border: '1px solid var(--q-border)',
                  borderRadius: 'var(--r)',
                  color: 'var(--t0)',
                  fontSize: 13,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui)',
                  transition: 'border-color 150ms',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--q-border-hover)' }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--q-border)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                style={{
                  padding: '8px 20px',
                  background: 'var(--q-accent)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--r)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui)',
                  transition: 'background 150ms',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--q-accent-hover)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--q-accent)' }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function QuizPage() {
  const { authFetch } = useAuth()
  const location = useLocation()
  const requestedQuizId = (location.state as { activeQuiz?: { mockTestId: string } } | null)?.activeQuiz?.mockTestId
  const [resuming, setResuming] = useState(true)
  const [resumeError, setResumeError] = useState('')
  const [activeQuiz, setActiveQuiz] = useState<any>(null)
  const [unfinishedQuiz, setUnfinishedQuiz] = useState<any>(null)
  const submitQuiz = useSubmitQuiz()
  useEffect(() => {
    let cancelled = false
    authFetch('/api/quiz/active').then(async res => {
      if (!res.ok) throw new Error('Could not check for an unfinished test. Reload to retry.')
      const quiz = await res.json()
      if (!cancelled) {
        if (quiz && quiz.mockTestId === requestedQuizId) setActiveQuiz(quiz)
        else setUnfinishedQuiz(quiz)
      }
    }).catch(err => { if (!cancelled) setResumeError(err.message) })
      .finally(() => { if (!cancelled) setResuming(false) })
    return () => { cancelled = true }
  }, [authFetch, requestedQuizId])

  const handleSubmit = useCallback((answers: Record<string, number>, _timeElapsed: number) => {
    if (!activeQuiz || submitQuiz.isPending) return
    const answerArray = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }))
    submitQuiz.mutate({
      mockTestId: activeQuiz.mockTestId,
      answers: answerArray,
    })
  }, [activeQuiz, submitQuiz.mutate, submitQuiz.isPending])

  if (resuming) return <p>Checking for an unfinished test…</p>
  if (resumeError) return <p role="alert">{resumeError}</p>
  if (activeQuiz) {
    return <>{submitQuiz.isError && <p role="alert">{submitQuiz.error.message}</p>}
      {submitQuiz.isPending && <p role="status">Submitting your answers…</p>}
      <QuizTaking quiz={activeQuiz} onSubmit={handleSubmit} /></>
  }

  return <>{unfinishedQuiz && <button onClick={() => setActiveQuiz(unfinishedQuiz)}>Resume unfinished {unfinishedQuiz.subjectName} test</button>}
    <QuizSelection onSelect={setActiveQuiz} /></>
}
