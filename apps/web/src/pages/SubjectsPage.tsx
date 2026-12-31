import { Link } from 'react-router-dom'
import { ChevronRight, FileText } from 'lucide-react'
import { useSubjects } from '../hooks/useSubjects'

function MarkCell({ label, value, available }: { label: string; value: number | null; available: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 72 }}>
      <span style={{ fontSize: 10, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
      <span style={{ fontSize: 16, fontWeight: 500, color: 'var(--t0)' }}>
        {available && value != null ? value : <span style={{ fontSize: 12, color: 'var(--t2)', fontWeight: 400 }}>Not available</span>}
      </span>
    </div>
  )
}

function statusFor(subject: { dataAvailability: { marks: boolean; attendance: boolean }; marks: { internalTotal: number | null } }): { label: string; color: string } {
  if (subject.dataAvailability.marks && subject.marks.internalTotal != null) {
    const m = subject.marks.internalTotal
    if (m < 50) return { label: 'At risk', color: 'var(--red)' }
    if (m < 60) return { label: 'Needs improvement', color: '#f59e0b' }
    return { label: 'Good', color: 'var(--green)' }
  }
  return { label: 'Insufficient data', color: 'var(--t2)' }
}

export default function SubjectsPage() {
  const { data, isLoading, isError, refetch } = useSubjects()

  if (isLoading) {
    return (
      <div style={{ maxWidth: 860, margin: '0 auto', padding: 24, width: '100%' }}>
        <div style={{ height: 18, width: 180, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
        <div style={{ height: 96, background: 'var(--b1)', borderRadius: 12, marginTop: 20, animation: 'pulse 1.4s ease-in-out infinite' }} />
        <div style={{ height: 96, background: 'var(--b1)', borderRadius: 12, marginTop: 12, animation: 'pulse 1.4s ease-in-out infinite' }} />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div style={{ maxWidth: 860, margin: '0 auto', padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Could not load subjects.</div>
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
    <div style={{ maxWidth: 860, margin: '0 auto', padding: 24, width: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontSize: 22, fontWeight: 300, color: 'var(--t0)' }}>My subjects</div>
        <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 4 }}>
          {data.student.name} · {data.student.registerNumber ?? ''} · {data.subjects.length} subject(s)
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.subjects.map((subject) => {
          const status = statusFor(subject)
          return (
            <Link
              key={subject.subjectId}
              to={`/subjects/${subject.subjectId}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                background: 'var(--s2)',
                border: '1px solid var(--b1)',
                borderRadius: 'var(--r-lg)',
                padding: '14px 18px',
                textDecoration: 'none',
                transition: 'border-color 120ms, background 120ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-dim)'
                e.currentTarget.style.background = 'var(--accent-bg)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--b1)'
                e.currentTarget.style.background = 'var(--s2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    background: 'var(--accent-bg)',
                    border: '1px solid var(--accent-dim)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FileText size={15} color="var(--accent)" strokeWidth={1.5} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 10, color: 'var(--t2)', fontFamily: 'var(--font-data)', letterSpacing: '0.08em' }}>{subject.code}</div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--t0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subject.name}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <MarkCell label="Internal" value={subject.marks.internalTotal} available={subject.dataAvailability.marks} />
                <MarkCell label="CAT1" value={subject.marks.cat1} available={subject.dataAvailability.marks} />
                <MarkCell label="CAT2" value={subject.marks.cat2} available={subject.dataAvailability.marks} />
                <MarkCell label="Attendance" value={subject.marks.attendancePercent} available={subject.dataAvailability.attendance} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 96 }}>
                  <span style={{ fontSize: 10, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Assignment</span>
                  <span style={{ fontSize: 12, color: subject.assignments.status === 'SUBMITTED' ? 'var(--green)' : '#f59e0b' }}>
                    {subject.assignments.submitted > 0 ? `${subject.assignments.submitted} submitted` : 'Pending'}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 100, justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: 11, fontWeight: 500, color: status.color }}>{status.label}</span>
                  <ChevronRight size={15} color="var(--t2)" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {data.subjects.length === 0 && (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--t2)', fontSize: 13 }}>
          No subjects are mapped to your account yet.
        </div>
      )}
    </div>
  )
}