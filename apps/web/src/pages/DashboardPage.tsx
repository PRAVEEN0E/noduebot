import { useNavigate } from 'react-router-dom'
import { ChevronRight, ClipboardList, MessageSquare } from 'lucide-react'
import { useDashboard } from '../hooks/useDashboard'
import { useQuizHistory } from '../hooks/useQuiz'
import { useAuth } from '../lib/auth'
import { DashboardData, RiskLevel } from '../types'
import { riskColor, formatTimestamp, attendanceColor } from '../lib/format'

const QUICK_PROMPTS = [
  'My attendance is low — what should I do?',
  'How do I prepare for semester exams?',
  'Give me a 30-day study plan',
  'What is my academic risk level?',
]

function subjectRisk(attendance: number, mark: number): RiskLevel {
  if (attendance < 65 || mark < 50) return 'HIGH'
  if (attendance < 75 || mark < 60) return 'MEDIUM'
  return 'LOW'
}

function CardShell({ children, accent, style }: { children: React.ReactNode; accent?: string; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        background: 'var(--s2)',
        border: '1px solid var(--b1)',
        borderLeft: accent ? `2px solid ${accent}` : undefined,
        borderRadius: 'var(--r-lg)',
        padding: '18px 20px',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function MetricCards({ data }: { data: DashboardData }) {
  const attendanceValues = Object.values(data.attendance)
  const markValues = Object.values(data.marks)
  const avgAttendance = attendanceValues.length ? attendanceValues.reduce((a, b) => a + b, 0) / attendanceValues.length : 0
  const avgMark = markValues.length ? markValues.reduce((a, b) => a + b, 0) / markValues.length : 0
  const attentionCount = data.subjects.filter((s) => subjectRisk(data.attendance[s.code] ?? 0, data.marks[s.code] ?? 0) !== 'LOW').length

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
      <CardShell accent={riskColor(data.riskLevel)}>
        <div className="data-label" style={{ marginBottom: 10 }}>Academic risk</div>
        <div style={{ fontSize: 20, fontWeight: 600, color: riskColor(data.riskLevel) }}>{data.riskLevel}</div>
        <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>{attentionCount} subjects need attention</div>
      </CardShell>

      <CardShell>
        <div className="data-label" style={{ marginBottom: 10 }}>Avg attendance</div>
        <div style={{ fontSize: 20, fontWeight: 500, color: 'var(--t0)' }}>{avgAttendance.toFixed(1)}%</div>
        <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>across {attendanceValues.length} subjects</div>
      </CardShell>

      <CardShell>
        <div className="data-label" style={{ marginBottom: 10 }}>Internal avg</div>
        <div style={{ fontSize: 20, fontWeight: 500, color: 'var(--t0)' }}>{avgMark.toFixed(1)}%</div>
        <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>across {markValues.length} subjects</div>
      </CardShell>

      <CardShell>
        <div className="data-label" style={{ marginBottom: 10 }}>Enrolled subjects</div>
        <div style={{ fontSize: 20, fontWeight: 500, color: 'var(--t0)' }}>{data.subjects.length}</div>
        <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>from NoDueNest DB-1</div>
      </CardShell>
    </div>
  )
}

function SubjectTable({ data }: { data: DashboardData }) {
  const navigate = useNavigate()
  const rows = data.subjects.map((s) => ({
    ...s,
    attendance: data.attendance[s.code] ?? 0,
    mark: data.marks[s.code] ?? 0,
    risk: subjectRisk(data.attendance[s.code] ?? 0, data.marks[s.code] ?? 0),
  }))

  return (
    <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--b0)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>Subject performance</span>
        <span className="data-label">{rows.length} subjects</span>
      </div>

      <div
        style={{
          padding: '8px 20px',
          borderBottom: '1px solid var(--b0)',
          display: 'grid',
          gridTemplateColumns: '48px 1fr 140px 56px 80px 64px',
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: '0.1em',
          color: 'var(--t2)',
          textTransform: 'uppercase',
        }}
      >
        <span>Code</span>
        <span>Subject</span>
        <span>Attendance</span>
        <span>%</span>
        <span>Mark</span>
        <span style={{ textAlign: 'right' }}>Risk</span>
      </div>

      {rows.map((row, i) => (
        <div
          key={row.code}
          onClick={() => navigate(`/subjects/${row.code}`)}
          style={{
            display: 'grid',
            gridTemplateColumns: '48px 1fr 140px 56px 80px 64px',
            padding: '11px 20px',
            borderBottom: i === rows.length - 1 ? 'none' : '1px solid var(--b0)',
            transition: 'background 120ms',
            cursor: 'pointer',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--s4)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, fontWeight: 500, color: 'var(--accent)' }}>{row.code}</span>
          <span style={{ fontSize: 13, color: 'var(--t0)' }}>{row.name}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 100, height: 3, background: 'var(--b1)', borderRadius: 2 }}>
              <div
                style={{
                  width: `${Math.min(100, row.attendance)}%`,
                  height: 3,
                  borderRadius: 2,
                  background: attendanceColor(row.attendance),
                }}
              />
            </div>
          </div>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t1)' }}>{row.attendance}%</span>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t1)' }}>{row.mark}</span>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: riskColor(row.risk) }} />
            <span style={{ fontSize: 9, fontWeight: 500, letterSpacing: '0.08em', color: riskColor(row.risk) }}>
              {row.risk === 'HIGH' ? 'HIGH' : row.risk === 'MEDIUM' ? 'MED' : 'LOW'}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function AssignmentsCard({ data }: { data: DashboardData }) {
  const assignments = data.assignments ?? []
  if (assignments.length === 0) return null
  return (
    <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--b0)', fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>
        Recent assignments
      </div>
      {assignments.slice(0, 5).map((a) => (
        <div key={a.id} style={{ padding: '11px 20px', borderBottom: '1px solid var(--b0)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--t1)' }}>{a.originalName ?? `Assignment (${a.subjectId.slice(0, 8)})`}</span>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 10, color: 'var(--t2)' }}>{formatTimestamp(a.submittedAt)}</span>
        </div>
      ))}
    </div>
  )
}

function RecentRecommendations({ data }: { data: DashboardData }) {
  const recs = data.recentRecommendations
  return (
    <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--b0)', fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>
        Recent recommendations
      </div>
      {recs.length === 0 ? (
        <div style={{ padding: 32, textAlign: 'center' }}>
          <MessageSquare size={24} color="var(--t3)" strokeWidth={1.5} style={{ margin: '0 auto' }} />
          <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 8 }}>No recommendations yet</div>
          <div style={{ fontSize: 11, color: 'var(--t2)' }}>Ask the advisor to get started</div>
        </div>
      ) : (
        recs.map((r, i) => (
          <div key={r.id} style={{ padding: '14px 20px', borderBottom: i === recs.length - 1 ? 'none' : '1px solid var(--b0)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t2)' }}>{formatTimestamp(r.createdAt)}</span>
              <span
                style={{
                  fontSize: 10,
                  background: 'var(--blue-bg)',
                  color: 'var(--blue)',
                  border: '1px solid rgba(96,165,250,0.2)',
                  padding: '2px 7px',
                  borderRadius: 4,
                }}
              >
                {r.detectedIntent}
              </span>
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--t1)',
                marginTop: 4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {r.query}
            </div>
            <div style={{ height: 2, background: 'var(--b1)', marginTop: 8, borderRadius: 1 }}>
              <div
                style={{
                  width: `${Math.min(100, Math.round(r.confidenceScore * 100))}%`,
                  height: 2,
                  background: 'var(--accent)',
                  borderRadius: 1,
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function QuizHistoryWidget() {
  const { user } = useAuth()
  const { data: history } = useQuizHistory(user?.id)
  const navigate = useNavigate()

  return (
    <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--b0)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>Recent mock tests</span>
        <button
          onClick={() => navigate('/quiz')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontSize: 11,
            cursor: 'pointer',
            fontFamily: 'var(--font-ui)',
          }}
        >
          Take a test →
        </button>
      </div>
      {!history || history.length === 0 ? (
        <div style={{ padding: 32, textAlign: 'center' }}>
          <ClipboardList size={24} color="var(--t3)" strokeWidth={1.5} style={{ margin: '0 auto' }} />
          <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 8 }}>No mock tests taken yet</div>
        </div>
      ) : (
        history.slice(0, 5).map((t, i) => (
          <div
            key={t.id}
            onClick={() => navigate(`/quiz/${t.id}`)}
            style={{
              padding: '11px 20px',
              borderBottom: i === Math.min(history.length, 5) - 1 ? 'none' : '1px solid var(--b0)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'background 120ms',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--s4)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--accent)' }}>{t.subjectCode}</span>
              <span style={{ fontSize: 13, color: 'var(--t0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.subjectName}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <span style={{ fontFamily: 'var(--font-data)', fontSize: 12, color: scoreColor(t.percentage) }}>{Math.round(t.percentage)}%</span>
              <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t2)' }}>{formatTimestamp(t.createdAt)}</span>
              <span style={{ fontSize: 11, color: 'var(--accent)' }}>Review →</span>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

function scoreColor(pct: number): string {
  if (pct >= 75) return 'var(--green)'
  if (pct >= 50) return 'var(--amber)'
  return 'var(--red)'
}

function QuickAsk() {
  const navigate = useNavigate()
  return (
    <div
      style={{
        background: 'var(--s2)',
        border: '1px solid var(--b1)',
        borderRadius: 'var(--r-lg)',
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>Ask your advisor</span>
      {QUICK_PROMPTS.map((prompt) => (
        <button
          key={prompt}
          onClick={() => navigate('/chat', { state: { query: prompt } })}
          style={{
            width: '100%',
            textAlign: 'left',
            padding: '9px 12px',
            borderRadius: 'var(--r)',
            background: 'var(--s3)',
            border: '1px solid var(--b1)',
            fontSize: 12,
            color: 'var(--t1)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontFamily: 'var(--font-ui)',
            transition: 'border-color 120ms, color 120ms, background 120ms',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--b2)'
            e.currentTarget.style.color = 'var(--t0)'
            e.currentTarget.style.background = 'var(--s4)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--b1)'
            e.currentTarget.style.color = 'var(--t1)'
            e.currentTarget.style.background = 'var(--s3)'
          }}
        >
          {prompt}
          <ChevronRight size={12} color="var(--t2)" />
        </button>
      ))}
    </div>
  )
}

function Skeleton() {
  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', padding: '18px 20px' }}>
            <div style={{ height: 10, width: 90, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
            <div style={{ height: 20, width: 60, background: 'var(--b1)', borderRadius: 3, marginTop: 12, animation: 'pulse 1.4s ease-in-out infinite' }} />
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', padding: 24 }}>
        <div style={{ height: 12, width: 160, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ height: 10, width: `${90 - i * 8}%`, background: 'var(--b1)', borderRadius: 3, marginTop: 18, animation: 'pulse 1.4s ease-in-out infinite' }} />
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard()

  if (isLoading) return <Skeleton />

  if (isError || !data) {
    return (
      <div style={{ padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Could not load your dashboard data.</div>
        <button
          onClick={() => refetch()}
          style={{
            background: 'var(--accent-bg)',
            border: '1px solid var(--accent-dim)',
            borderRadius: 'var(--r)',
            padding: '8px 16px',
            fontSize: 12,
            color: 'var(--t0)',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 500, color: 'var(--t0)' }}>Welcome, {data.student.name}</div>
          <div style={{ fontSize: 12, color: 'var(--t2)' }}>
            {data.student.registerNumber ?? data.student.email} · {data.student.department ?? 'Student'}
          </div>
        </div>
      </div>
      <MetricCards data={data} />
      <SubjectTable data={data} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}>
        <RecentRecommendations data={data} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <QuickAsk />
          <AssignmentsCard data={data} />
          <QuizHistoryWidget />
        </div>
      </div>
    </div>
  )
}