import { useParams, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useSubject } from '../hooks/useSubject'
import { riskColor, attendanceColor } from '../lib/format'

function Stat({ label, value, available, color }: { label: string; value: string; available: boolean; color?: string }) {
  return (
    <div
      style={{
        background: 'var(--s2)',
        border: '1px solid var(--b1)',
        borderLeft: `2px solid ${color ?? 'var(--b1)'}`,
        borderRadius: 'var(--r-lg)',
        padding: '18px 20px',
        minHeight: 72,
      }}
    >
      <div className="data-label" style={{ marginBottom: 10 }}>{label}</div>
      {available ? (
        <div style={{ fontSize: 20, fontWeight: 500, color: 'var(--t0)' }}>{value}</div>
      ) : (
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Not available</div>
      )}
    </div>
  )
}

export default function SubjectPage() {
  const { subjectId = '' } = useParams()
  const navigate = useNavigate()

  const { data, isLoading, isError, refetch } = useSubject(subjectId)

  if (isLoading) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
        <div style={{ height: 12, width: 160, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
        <div style={{ height: 10, width: '60%', background: 'var(--b1)', borderRadius: 3, marginTop: 16, animation: 'pulse 1.4s ease-in-out infinite' }} />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Could not load subject data.</div>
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

  const { subject, attendance, marks, riskLevel, assignments } = data
  const hasMarks = marks != null
  const hasAttendance = attendance != null

  const assessmentRows = hasMarks
    ? [
        { label: 'CAT1', value: marks.cat1 },
        { label: 'CAT2', value: marks.cat2 },
        { label: 'CAT3', value: marks.cat3 },
        { label: 'Internal total', value: marks.internalMarksTotal },
      ]
    : []

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', width: '100%' }}>
      {/* Subject header */}
      <div>
        <div
          style={{
            fontFamily: 'var(--font-data)',
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: '0.18em',
            color: 'var(--accent)',
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          {subject.code}
        </div>
        <div style={{ fontSize: 26, fontWeight: 300, color: 'var(--t0)', lineHeight: 1.2 }}>{subject.name}</div>
        <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 6 }}>
          {data.student.name} · {data.student.registerNumber ?? ''}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <Stat label="Attendance" value={`${attendance}%`} available={hasAttendance} color={hasAttendance ? attendanceColor(attendance) : undefined} />
        <Stat
          label="Internal mark"
          value={marks ? `${marks.internalMarksTotal}/100` : ''}
          available={hasMarks}
          color="var(--accent)"
        />
        <Stat label="Risk level" value={riskLevel ?? ''} available={riskLevel != null} color={riskLevel ? riskColor(riskLevel) : undefined} />
      </div>

      {/* Assessment table */}
      {hasMarks ? (
        <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', padding: '18px 20px' }}>
          <div className="data-label" style={{ marginBottom: 16 }}>Assessments</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${assessmentRows.length}, 1fr)`, gap: 12 }}>
            {assessmentRows.map((a) => (
              <div key={a.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 10, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{a.label}</span>
                <span style={{ fontFamily: 'var(--font-data)', fontSize: 18, color: 'var(--t0)' }}>
                  {a.value != null ? a.value : <span style={{ fontSize: 12, color: 'var(--t2)', fontFamily: 'var(--font-ui)' }}>Not available</span>}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', padding: '18px 20px' }}>
          <div className="data-label" style={{ marginBottom: 8 }}>Assessments</div>
          <div style={{ fontSize: 13, color: 'var(--t2)' }}>No evaluation records available.</div>
        </div>
      )}

      {/* Assignments */}
      <div>
        <div className="data-label" style={{ marginBottom: 10 }}>Assignments</div>
        {assignments && assignments.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {assignments.map((a) => (
              <div key={a.id} style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r)', padding: '12px 16px' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>{a.originalName ?? 'Assignment'}</div>
                <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>
                  Submitted {new Date(a.submittedAt).toLocaleDateString()} · SUBMITTED
                </div>
                {a.aiFeedback && (
                  <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 6, lineHeight: 1.5 }}>{a.aiFeedback}</div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 13, color: 'var(--t2)' }}>Not available</div>
        )}
      </div>

      {/* Weak areas */}
      <div>
        <div className="data-label" style={{ marginBottom: 10 }}>Identified weak areas</div>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>
          {riskLevel === 'LOW'
            ? 'No weak areas identified'
            : riskLevel
              ? `${riskLevel} risk — attendance ${attendance}% and internal mark ${marks?.internalMarksTotal ?? 'n/a'}/100 need improvement. Ask the advisor for a plan.`
              : 'Insufficient data to assess weak areas.'}
        </div>
      </div>

      {/* Ask advisor */}
      <button
        onClick={() => navigate('/chat', { state: { query: `Help me improve in ${subject.name}` } })}
        style={{
          width: '100%',
          padding: '12px 20px',
          background: 'var(--accent-bg)',
          border: '1px solid var(--accent-dim)',
          borderRadius: 'var(--r-lg)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-ui)',
          transition: 'background 150ms',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-bg2)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent-bg)')}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>Ask advisor about {subject.name}</span>
        <ChevronRight size={16} color="var(--accent)" />
      </button>
    </div>
  )
}