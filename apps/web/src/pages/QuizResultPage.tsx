import { useParams, useNavigate } from 'react-router-dom'
import { useQuizResult, useGenerateQuiz } from '../hooks/useQuiz'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function scoreColor(pct: number): string {
  if (pct >= 75) return 'var(--green)'
  if (pct >= 50) return 'var(--amber)'
  return 'var(--red)'
}

function scoreLabel(pct: number): string {
  if (pct >= 90) return 'Excellent — you\'re ready!'
  if (pct >= 75) return 'Good effort — keep going'
  if (pct >= 60) return 'Decent — focus on weak areas'
  if (pct >= 50) return 'Needs improvement'
  return 'Revise these topics urgently'
}

function ScoreCircle({ percentage }: { percentage: number }) {
  const color = scoreColor(percentage)
  const bg = percentage >= 75 ? 'var(--green-bg)' : percentage >= 50 ? 'var(--amber-bg)' : 'var(--red-bg)'
  return (
    <div style={{
      width: 80,
      height: 80,
      borderRadius: '50%',
      border: `3px solid ${color}`,
      background: bg,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 16px',
    }}>
      <span style={{ fontSize: 24, fontFamily: 'var(--font-data)', fontWeight: 600, color, lineHeight: 1 }}>{Math.round(percentage)}</span>
      <span style={{ fontSize: 12, color: 'var(--t2)' }}>%</span>
    </div>
  )
}

function QuestionReview({ q, index }: { q: any; index: number }) {
  const letters = ['A', 'B', 'C', 'D']
  return (
    <div style={{
      background: 'var(--s2)',
      border: '1px solid var(--b1)',
      borderRadius: 'var(--r-lg)',
      overflow: 'hidden',
      marginBottom: 12,
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--b0)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--accent)' }}>Q{index + 1}</span>
          <span style={{
            fontSize: 10,
            background: 'var(--blue-bg)',
            color: 'var(--blue)',
            border: '1px solid rgba(96,165,250,0.2)',
            borderRadius: 100,
            padding: '2px 8px',
          }}>
            {q.topic}
          </span>
        </div>
        <span style={{
          fontSize: 11,
          fontWeight: 500,
          color: q.isCorrect ? 'var(--green)' : 'var(--red)',
        }}>
          {q.isCorrect ? '✓ CORRECT' : '✗ WRONG'}
        </span>
      </div>

      {/* Question text */}
      <div style={{ padding: '12px 16px', fontSize: 14, color: 'var(--t0)' }}>
        {q.questionText}
      </div>

      {/* Options */}
      {q.options.map((opt: string, i: number) => {
        const isCorrect = i === q.correctAnswer
        const isStudentWrong = q.studentAnswer === i && !isCorrect
        const bg = isCorrect ? 'var(--green-bg)' : isStudentWrong ? 'var(--red-bg)' : 'transparent'
        const color = isCorrect ? 'var(--green)' : isStudentWrong ? 'var(--red)' : 'var(--t2)'
        return (
          <div key={i} style={{
            padding: '8px 16px',
            borderBottom: '1px solid var(--b0)',
            fontSize: 13,
            background: bg,
            color,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <span>{isCorrect ? '✓' : isStudentWrong ? '✗' : ''}</span>
            <span style={{ fontFamily: 'var(--font-data)', fontWeight: 500, minWidth: 16 }}>{letters[i]}.</span>
            <span>{opt}</span>
          </div>
        )
      })}

      {/* Explanation */}
      <div style={{
        background: 'var(--s3)',
        borderTop: '1px solid var(--b0)',
        padding: '12px 16px',
      }}>
        <div style={{ fontSize: 9, fontWeight: 500, letterSpacing: '0.1em', color: 'var(--t2)', marginBottom: 4 }}>EXPLANATION</div>
        <div style={{ fontSize: 12, color: 'var(--t1)', lineHeight: 1.6 }}>{q.explanation}</div>
      </div>
    </div>
  )
}

export default function QuizResultPage() {
  const { mockTestId } = useParams<{ mockTestId: string }>()
  const navigate = useNavigate()
  const { data: result, isLoading, isError } = useQuizResult(mockTestId)
  const generateQuiz = useGenerateQuiz()

  if (isLoading) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Loading results...</div>
      </div>
    )
  }

  if (isError || !result) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Could not load quiz results.</div>
        <button
          onClick={() => navigate('/quiz')}
          style={{
            marginTop: 12,
            padding: '8px 16px',
            background: 'var(--accent-bg)',
            border: '1px solid var(--accent-dim)',
            borderRadius: 'var(--r)',
            color: 'var(--t0)',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          Back to quiz
        </button>
      </div>
    )
  }

  const r = result
  function handleRetake() {
    generateQuiz.mutate({ subjectCode: r.subjectCode, count: 10, difficulty: 'balanced' }, {
      onSuccess: (data) => {
        navigate('/quiz', { state: { activeQuiz: data } })
      },
    })
  }

  const correctCount = r.questions.filter((q) => q.isCorrect).length

  return (
    <div style={{ padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 700, margin: '0 auto' }}>
      {generateQuiz.isError && <p role="alert">{generateQuiz.error.message}</p>}
      {/* Score header */}
      <div style={{
        background: 'var(--s2)',
        border: '1px solid var(--b1)',
        borderRadius: 'var(--r-lg)',
        padding: 28,
        textAlign: 'center',
      }}>
        <ScoreCircle percentage={r.percentage} />
        <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--t0)', marginBottom: 16 }}>
          {Math.round(r.percentage)}% — {scoreLabel(r.percentage)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 4 }}>Correct</div>
            <div style={{ fontSize: 14, fontFamily: 'var(--font-data)', color: 'var(--green)' }}>{correctCount}/{r.maxScore}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 4 }}>Time</div>
            <div style={{ fontSize: 14, fontFamily: 'var(--font-data)', color: 'var(--t0)' }}>{formatTime(r.timeTaken)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 4 }}>Subject</div>
            <div style={{ fontSize: 14, color: 'var(--t0)' }}>{r.subjectCode}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button
            onClick={handleRetake}
            disabled={generateQuiz.isPending}
            style={{
              padding: '8px 20px',
              background: 'transparent',
              border: '1px solid var(--accent-dim)',
              borderRadius: 'var(--r)',
              color: 'var(--accent)',
              fontSize: 12,
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
            }}
          >
            {generateQuiz.isPending ? 'Generating...' : 'Retake this test'}
          </button>
          <button
            onClick={() => navigate('/quiz')}
            style={{
              padding: '8px 20px',
              background: 'var(--accent)',
              color: 'var(--s0)',
              border: 'none',
              borderRadius: 'var(--r)',
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
            }}
          >
            New test
          </button>
        </div>
      </div>

      {/* Question review */}
      <div className="data-label" style={{ padding: '0 4px' }}>QUESTION REVIEW</div>
      {r.questions.map((q, i) => (
        <QuestionReview key={q.id} q={q} index={i} />
      ))}
    </div>
  )
}
