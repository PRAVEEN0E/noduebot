import { KeyboardEvent, useEffect, useRef, useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MessageSquare, Send, Mic, MicOff, Volume2 } from 'lucide-react'
import { Message, RecommendationData, StudyPlan, AgentResult } from '../types'
import { confidenceColor } from '../lib/format'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'

const CHIPS = [
  'My attendance is low',
  'How do I prepare for exam?',
  'Give me a study plan',
  'What is my career readiness?',
  'Explain my academic risk',
]

interface StreamState {
  intent?: string
  confidence?: number
  agents?: string[]
  phase: 'intent' | 'agents' | 'finalizing' | 'done'
}

function StreamingCard({ stream }: { stream: StreamState }) {
  return (
    <div className="msg-enter" style={{ display: 'flex', justifyContent: 'flex-start' }}>
      <div
        style={{
          maxWidth: '88%',
          minWidth: 320,
          background: 'var(--s2)',
          border: '1px solid var(--b1)',
          borderLeft: '2px solid var(--accent)',
          borderRadius: '3px var(--r-lg) var(--r-lg) var(--r-lg)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'var(--s3)',
            borderBottom: '1px solid var(--b0)',
            padding: '9px 15px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 9, fontWeight: 500, letterSpacing: '0.18em', color: 'var(--accent)' }}>
            AI ADVISOR
          </span>
          <span style={{ fontSize: 10, color: 'var(--t2)' }}>Streaming…</span>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--t2)', width: 84, flexShrink: 0 }}>Intent</span>
            {stream.intent ? (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  fontFamily: 'var(--font-data)',
                  color: 'var(--t1)',
                  background: 'var(--s1)',
                  border: '1px solid var(--b0)',
                  padding: '2px 8px',
                  borderRadius: 4,
                }}
              >
                {stream.intent}
                {stream.confidence !== undefined ? ` · ${Math.round(stream.confidence * 100)}%` : ''}
              </span>
            ) : (
              <div style={{ height: 10, width: 140, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--t2)', width: 84, flexShrink: 0 }}>Agents</span>
            {stream.agents ? (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(stream.agents ?? []).map((agent) => (
                  <span
                    key={agent}
                    style={{
                      fontSize: 9,
                      fontWeight: 500,
                      color: 'var(--t2)',
                      background: 'var(--s1)',
                      border: '1px solid var(--b0)',
                      padding: '2px 7px',
                      borderRadius: 4,
                      fontFamily: 'var(--font-data)',
                    }}
                  >
                    {agent}
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ height: 10, width: 200, background: 'var(--b1)', borderRadius: 3, animation: 'pulse 1.4s ease-in-out infinite' }} />
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 4 }}>
            {stream.phase === 'finalizing' ? 'Consulting agents and composing answer…' : 'Consulting agents…'}
          </div>
        </div>
      </div>
    </div>
  )
}

function AgentDetailPanel({ agent, onClose }: { agent: AgentResult; onClose: () => void }) {
  const confPct = Math.round(agent.confidence * 100)
  const confColor = confidenceColor(confPct)
  const evidence = agent.evidence ?? []
  const metadata = agent.metadata ?? {}

  return (
    <div
      style={{
        marginTop: 10,
        background: 'var(--s1)',
        border: '1px solid var(--b0)',
        borderRadius: 'var(--r)',
        overflow: 'hidden',
      }}
      role="region"
      aria-label={`${agent.agentId} agent details`}
    >
      <div
        style={{
          background: 'var(--s3)',
          borderBottom: '1px solid var(--b0)',
          padding: '8px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              fontFamily: 'var(--font-data)',
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: 'var(--accent)',
              textTransform: 'uppercase',
            }}
          >
            {agent.agentId}
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 500,
              padding: '2px 6px',
              borderRadius: 4,
              color: confColor,
              background:
                confPct >= 80 ? 'var(--green-bg)' : confPct >= 60 ? 'var(--amber-bg)' : 'var(--red-bg)',
              fontFamily: 'var(--font-data)',
            }}
          >
            {confPct}%
          </span>
        </div>
        <button
          onClick={onClose}
          onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
          aria-label="Close agent details"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--t2)',
            cursor: 'pointer',
            fontSize: 14,
            padding: '2px 6px',
            borderRadius: 4,
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>
      <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {agent.recommendation && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 4, fontFamily: 'var(--font-data)', letterSpacing: '0.1em' }}>
              RECOMMENDATION
            </div>
            <div style={{ fontSize: 12, color: 'var(--t1)', lineHeight: 1.5 }}>
              {agent.recommendation}
            </div>
          </div>
        )}
        {agent.reasoning && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 4, fontFamily: 'var(--font-data)', letterSpacing: '0.1em' }}>
              REASONING
            </div>
            <div style={{ fontSize: 12, color: 'var(--t1)', lineHeight: 1.5 }}>
              {agent.reasoning}
            </div>
          </div>
        )}
        {evidence.length > 0 && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 4, fontFamily: 'var(--font-data)', letterSpacing: '0.1em' }}>
              EVIDENCE
            </div>
            {evidence.map((e, i) => (
              <div
                key={i}
                style={{
                  fontFamily: 'var(--font-data)',
                  fontSize: 10,
                  color: 'var(--t1)',
                  paddingLeft: 8,
                  borderLeft: '1px solid var(--b1)',
                  marginBottom: 2,
                  lineHeight: 1.5,
                }}
              >
                <span style={{ color: 'var(--accent)' }}>{e.source}</span>
                <span style={{ color: 'var(--t1)' }}> → {String(e.value)}</span>
                {e.context ? <span style={{ color: 'var(--t2)' }}> ({e.context})</span> : null}
              </div>
            ))}
          </div>
        )}
        {metadata.studyPlan && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--t2)', marginBottom: 4, fontFamily: 'var(--font-data)', letterSpacing: '0.1em' }}>
              GENERATED PLAN
            </div>
            <div style={{ fontSize: 11, color: 'var(--t1)', lineHeight: 1.5 }}>
              {metadata.studyPlan.duration_days} days · {metadata.studyPlan.daily_hours}h/day · {metadata.studyPlan.priority_subjects?.length ?? 0} priority subjects
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function AiResponseCard({ message, onGeneratePlan, chatLoading, chatError, planCount }: {
  message: Message;
  onGeneratePlan: (query: string) => void;
  chatLoading: boolean;
  chatError: string | null;
  planCount: number;
}) {
  const [openAgent, setOpenAgent] = useState<string | null>(null)
  const [showStudyPlan, setShowStudyPlan] = useState(false)
  const [showEvidence, setShowEvidence] = useState(false)
  const [showReasoning, setShowReasoning] = useState(false)
  const rec = message.recommendation
  if (!rec) {
    return (
      <div className="msg-enter" style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <div style={{ maxWidth: '88%', background: 'var(--s2)', border: '1px solid var(--b1)', borderLeft: '2px solid var(--accent)', borderRadius: '3px var(--r-lg) var(--r-lg) var(--r-lg)', padding: '12px 15px', fontSize: 13, color: 'var(--t1)', lineHeight: 1.6 }}>
          {message.content}
        </div>
      </div>
    )
  }

  const confidencePct = Math.round(rec.confidence * 100)
  const confColor = confidenceColor(confidencePct)
  const evidence = rec.evidence ?? []
  const why = rec.why ?? []
  const action = rec.action
  const agentResults = rec.agentResults ?? []
  const hasStudyPlan = !!rec.studyPlan
  const [actionState, setActionState] = useState<'idle' | 'loading' | 'error' | 'success'>('idle')
  const clickedPlanCountRef = useRef(0)

  useEffect(() => {
    if (actionState !== 'loading') return
    if (chatError) { setActionState('error'); return }
    if (!chatLoading && planCount > clickedPlanCountRef.current) setActionState('success')
  }, [actionState, chatLoading, chatError, planCount])

  const handleAgentClick = useCallback((agentId: string) => { setOpenAgent(p => p === agentId ? null : agentId) }, [])
  const handleActionClick = useCallback(() => {
    if (hasStudyPlan) { setShowStudyPlan(p => !p); return }
    const ar = rec?.actionRequest
    if (!ar?.query || actionState === 'loading' || chatLoading) return
    clickedPlanCountRef.current = planCount
    setActionState('loading')
    onGeneratePlan(ar.query)
  }, [hasStudyPlan, rec?.actionRequest, actionState, chatLoading, planCount, onGeneratePlan])
  const handleKeyDown = useCallback((e: React.KeyboardEvent, fn: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn() }
    if (e.key === 'Escape') { setOpenAgent(null); setShowStudyPlan(false) }
  }, [])

  const meta = (id: string) => agentResults.find(a => a.agentId === id)?.metadata ?? {}
  const riskMeta = meta('risk')
  const perfMeta = meta('performance')
  const learnMeta = meta('learning')
  const roadMeta = meta('roadmap')
  const careerMeta = meta('career')
  const sp = hasStudyPlan ? rec.studyPlan : null
  const riskLevel: string | null = sp?.studentProfile?.riskLevel ?? riskMeta.risk_band ?? riskMeta.riskLevel ?? null

  const lowAtt: string[] = riskMeta.low_attendance_subjects ?? []
  const weakSubjs: string[] = perfMeta.weak_subjects ?? learnMeta.weak_subjects ?? []
  const strongSubjs: string[] = perfMeta.strong_subjects ?? []
  const subjPcts: Record<string, number> = perfMeta.subject_percentages ?? learnMeta.all_subject_percentages ?? {}
  const pendingAsn: string[] = perfMeta.pending_assignment_subjects ?? riskMeta.pending_assignment_subjects ?? []
  const asnCount: number = perfMeta.assignment_count ?? learnMeta.assignment_count ?? 0
  const attAvg: number | null = perfMeta.attendance_average ?? riskMeta.attendance_average ?? null
  const overallAvg: number | null = perfMeta.overall_average_pct ?? null
  const gaps: { subject: string; percentage: number; gap: number }[] = learnMeta.learning_gaps ?? []
  const phases: { phase: string; targets: string[] }[] = roadMeta.phases ?? roadMeta.milestones ?? []
  const techStack: string[] = roadMeta.technologyStack ?? []
  const careerTarget: string = roadMeta.careerTarget ?? ''
  const placement: string = careerMeta.placementReadiness ?? ''
  const skillGaps: string[] = careerMeta.skillGaps ?? []

  const intentLabel = (rec.intent ?? '').replace(/_/g, ' ')

  return (
    <div className="msg-enter" style={{ display: 'flex', justifyContent: 'flex-start' }}>
      <div style={{ maxWidth: '88%', background: 'var(--s2)', border: '1px solid var(--b1)', borderLeft: '2px solid var(--accent)', borderRadius: '3px var(--r-lg) var(--r-lg) var(--r-lg)', overflow: 'hidden' }}>

        {/* A. Header */}
        <div style={{ background: 'var(--s3)', borderBottom: '1px solid var(--b0)', padding: '9px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-data)', fontSize: 9, fontWeight: 500, letterSpacing: '0.18em', color: 'var(--accent)' }}>AI ADVISOR</span>
            <span style={{ color: 'var(--b2)', fontSize: 12 }}>·</span>
            <span style={{ fontSize: 10, color: 'var(--t2)' }}>{intentLabel || '—'}</span>
            <button
              type="button"
              onClick={() => {
                const textToSpeak = action || message.content || 'No advice to read.'
                if ('speechSynthesis' in window) {
                  window.speechSynthesis.cancel()
                  const clean = textToSpeak.replace(/[*_#`[\]]/g, '')
                  const u = new SpeechSynthesisUtterance(clean.slice(0, 300))
                  window.speechSynthesis.speak(u)
                }
              }}
              title="Listen to response"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                padding: '2px 4px',
              }}
            >
              <Volume2 size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {(rec.agents ?? []).map(agent => {
              const ar = agentResults.find(a => a.agentId === agent)
              const isOpen = openAgent === agent
              return (
                <button key={agent} onClick={() => handleAgentClick(agent)} onKeyDown={e => handleKeyDown(e, () => handleAgentClick(agent))} aria-expanded={isOpen} aria-controls={`agent-panel-${agent}`} aria-label={`${agent} agent details`} style={{ fontSize: 9, fontWeight: 500, color: isOpen ? 'var(--accent)' : 'var(--t2)', background: isOpen ? 'var(--accent-bg)' : 'var(--s1)', border: `1px solid ${isOpen ? 'var(--accent-dim)' : 'var(--b0)'}`, padding: '2px 7px', borderRadius: 4, fontFamily: 'var(--font-data)', cursor: ar ? 'pointer' : 'default', opacity: ar ? 1 : 0.6, transition: 'all 120ms', outline: 'none' }} disabled={!ar}>{agent}</button>
              )
            })}
            <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, fontWeight: 500, padding: '3px 9px', borderRadius: 4, color: confColor, background: confidencePct >= 80 ? 'var(--green-bg)' : confidencePct >= 60 ? 'var(--amber-bg)' : 'var(--red-bg)' }}>{confidencePct}%</span>
          </div>
        </div>

        <div style={{ padding: 16 }}>

          {/* B. Risk */}
          {riskLevel && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--s0)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: 'var(--font-data)', fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)' }}>RISK</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: riskLevel === 'HIGH' ? 'var(--danger)' : riskLevel === 'MEDIUM' ? 'var(--warn)' : 'var(--ok)' }}>{riskLevel}</span>
              {overallAvg !== null && <span style={{ fontSize: 10, color: 'var(--t2)', marginLeft: 'auto' }}>Avg {overallAvg}%</span>}
            </div>
          )}

          {/* C. Subject Performance */}
          {Object.keys(subjPcts).length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 8 }}>SUBJECT PERFORMANCE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {Object.entries(subjPcts).map(([name, pct]) => {
                  const isWeak = weakSubjs.includes(name)
                  const isStrong = strongSubjs.includes(name)
                  return (
                    <div key={name} style={{ padding: '8px 12px', background: 'var(--s0)', border: `1px solid ${isWeak ? 'var(--danger-dim, var(--b1))' : 'var(--b0)'}`, borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)', flex: '1 1 120px', minWidth: 0 }}>{name}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-data)', color: pct >= 75 ? 'var(--ok)' : pct >= 60 ? 'var(--warn)' : 'var(--danger)' }}>{pct}%</span>
                      {isWeak && <span style={{ fontSize: 9, color: 'var(--danger)', fontWeight: 500 }}>WEAK</span>}
                      {isStrong && <span style={{ fontSize: 9, color: 'var(--ok)', fontWeight: 500 }}>STRONG</span>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* D. Priority Subjects (from study plan) */}
          {sp?.priorities && sp.priorities.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 8 }}>PRIORITY SUBJECTS</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {sp.priorities.map((p: any) => (
                  <div key={p.code} style={{ padding: '8px 12px', background: 'var(--s0)', border: '1px solid var(--b0)', borderRadius: 'var(--r)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)' }}>{p.subject}</span>
                      <span style={{ fontSize: 9, fontWeight: 600, padding: '1px 6px', borderRadius: 3, color: p.priorityLevel === 'HIGH' ? 'var(--danger)' : p.priorityLevel === 'MEDIUM' ? 'var(--warn)' : 'var(--ok)', background: 'var(--s2)', border: '1px solid var(--b0)' }}>{p.priorityLevel}</span>
                      <span style={{ fontSize: 9, color: 'var(--t2)', fontFamily: 'var(--font-data)', marginLeft: 'auto' }}>{p.priorityScore}/100 · {p.allocatedMinutesPerDay} min/day</span>
                    </div>
                    {p.evidence?.length > 0 && <div style={{ fontSize: 10, color: 'var(--t2)', lineHeight: 1.4 }}>{p.evidence.join(' · ')}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* E. Learning Gaps */}
          {gaps.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 8 }}>LEARNING GAPS</div>
              {gaps.map((g, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: i < gaps.length - 1 ? '1px solid var(--b0)' : 'none' }}>
                  <span style={{ fontSize: 12, color: 'var(--t0)', flex: 1 }}>{g.subject}</span>
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-data)', color: 'var(--warn)' }}>{g.gap}% gap</span>
                  <span style={{ fontSize: 10, color: 'var(--t2)' }}>({g.percentage}% → 60%)</span>
                </div>
              ))}
            </div>
          )}

          {/* F. Study Plan */}
          {hasStudyPlan && (
            <div style={{ marginBottom: 14 }}>
              <button onClick={() => setShowStudyPlan(p => !p)} onKeyDown={e => handleKeyDown(e, () => setShowStudyPlan(p => !p))} aria-expanded={showStudyPlan} aria-controls="study-plan-panel" style={{ width: '100%', textAlign: 'left', background: 'var(--accent-bg)', border: '1px solid var(--accent-dim)', borderRadius: 'var(--r)', padding: '8px 14px', fontSize: 11, fontWeight: 500, color: 'var(--t0)', cursor: 'pointer', outline: 'none', transition: 'all 120ms' }}>
                {showStudyPlan ? '▾ Hide 7-Day Study Plan' : '▸ Show 7-Day Study Plan'}
              </button>
              {showStudyPlan && (
                <div id="study-plan-panel" role="region" aria-label="Study plan details" style={{ marginTop: 6 }}>
                  <StudyPlanCard plan={rec.studyPlan!} />
                </div>
              )}
            </div>
          )}
          {!hasStudyPlan && rec.studyPlan && <StudyPlanCard plan={rec.studyPlan} />}

          {/* G. Attendance Alert */}
          {lowAtt.length > 0 && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--warn-bg, var(--s0))', border: '1px solid var(--warn-dim, var(--b0))', borderRadius: 'var(--r)' }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--warn, var(--t2))', marginBottom: 6 }}>ATTENDANCE ALERT</div>
              {lowAtt.map((s, i) => <div key={i} style={{ fontSize: 12, color: 'var(--t0)', lineHeight: 1.6 }}>{s}</div>)}
              {attAvg !== null && <div style={{ fontSize: 10, color: 'var(--t2)', marginTop: 4 }}>Average: {attAvg}%</div>}
              <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 6, fontStyle: 'italic' }}>Prioritize attending upcoming sessions in these subjects.</div>
            </div>
          )}

          {/* H. Assignment Workload */}
          {(asnCount > 0 || pendingAsn.length > 0) && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--s0)', border: '1px solid var(--b0)', borderRadius: 'var(--r)' }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 6 }}>ASSIGNMENT WORKLOAD</div>
              <div style={{ fontSize: 12, color: 'var(--t0)' }}>{asnCount} assignment{asnCount !== 1 ? 's' : ''} considered</div>
              {pendingAsn.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 10, color: 'var(--warn)' }}>Pending: </span>
                  <span style={{ fontSize: 11, color: 'var(--t1)' }}>{pendingAsn.join(', ')}</span>
                </div>
              )}
            </div>
          )}

          {/* I. Roadmap Timeline */}
          {(phases.length > 0 || techStack.length > 0 || careerTarget) && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 8 }}>ROADMAP</div>
              {phases.map((ph, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 14 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: i === 0 ? 'var(--accent)' : 'var(--b2)' }} />
                    {i < phases.length - 1 && <div style={{ width: 1, flex: 1, background: 'var(--b1)', marginTop: 2 }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: 4 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--t1)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{ph.phase}</div>
                    {ph.targets.map((t, j) => <div key={j} style={{ fontSize: 12, color: 'var(--t0)', lineHeight: 1.5 }}>{t}</div>)}
                  </div>
                </div>
              ))}
              {techStack.length > 0 && (
                <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {techStack.map((t, i) => <span key={i} style={{ fontSize: 9, padding: '2px 7px', background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 4, color: 'var(--t1)', fontFamily: 'var(--font-data)' }}>{t}</span>)}
                </div>
              )}
              {careerTarget && <div style={{ marginTop: 6, fontSize: 11, color: 'var(--t2)' }}>Target: <span style={{ color: 'var(--t0)', fontWeight: 500 }}>{careerTarget}</span></div>}
            </div>
          )}

          {/* J. Career Readiness */}
          {(placement || skillGaps.length > 0) && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--s0)', border: '1px solid var(--b0)', borderRadius: 'var(--r)' }}>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', marginBottom: 6 }}>CAREER READINESS</div>
              {placement && <div style={{ fontSize: 12, color: 'var(--t0)', marginBottom: 4 }}>Placement readiness: <span style={{ fontWeight: 600, color: placement === 'High' ? 'var(--ok)' : placement === 'Medium' ? 'var(--warn)' : 'var(--danger)' }}>{placement}</span></div>}
              {skillGaps.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {skillGaps.map((g, i) => <div key={i} style={{ fontSize: 11, color: 'var(--t1)' }}>• {g}</div>)}
                </div>
              )}
            </div>
          )}

          {/* K. Confidence + Reasoning */}
          <div style={{ marginBottom: 14, padding: '10px 14px', background: 'var(--s0)', border: '1px solid var(--b0)', borderRadius: 'var(--r)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)' }}>CONFIDENCE</span>
              <span style={{ fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-data)', color: confColor }}>{confidencePct}%</span>
              <span style={{ fontSize: 10, color: 'var(--t2)' }}>{confidencePct >= 80 ? 'High confidence' : confidencePct >= 60 ? 'Medium confidence' : 'Low confidence'}</span>
            </div>
            {why.length > 0 && (
              <>
                <button onClick={() => setShowReasoning(p => !p)} onKeyDown={e => handleKeyDown(e, () => setShowReasoning(p => !p))} aria-expanded={showReasoning} style={{ background: 'none', border: 'none', padding: 0, fontSize: 10, color: 'var(--accent)', cursor: 'pointer', outline: 'none', fontWeight: 500 }}>{showReasoning ? '▾ Hide reasoning' : '▸ Why this plan?'}</button>
                {showReasoning && (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {why.map((item, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <span style={{ color: 'var(--accent)', fontSize: 11, flexShrink: 0, marginTop: 1 }}>›</span>
                        <span style={{ fontSize: 11, color: 'var(--t1)', lineHeight: 1.5 }}>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* L. Evidence (collapsible) */}
          {evidence.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <button onClick={() => setShowEvidence(p => !p)} onKeyDown={e => handleKeyDown(e, () => setShowEvidence(p => !p))} aria-expanded={showEvidence} style={{ background: 'none', border: 'none', padding: 0, fontSize: 10, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--t2)', cursor: 'pointer', outline: 'none', marginBottom: 6 }}>{showEvidence ? '▾ EVIDENCE' : '▸ EVIDENCE'}</button>
              {showEvidence && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {evidence.map((e, i) => (
                    <div key={i} style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t1)', paddingLeft: 10, borderLeft: '1px solid var(--b1)', lineHeight: 1.5 }}>
                      <span style={{ color: 'var(--accent)' }}>{e.source}</span>
                      <span style={{ color: 'var(--t1)' }}> → {String(e.value)}</span>
                      {e.context ? <span style={{ color: 'var(--t2)' }}> ({e.context})</span> : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* M. Agent Detail Panels */}
          {openAgent && agentResults.map(ar => {
            if (ar.agentId !== openAgent) return null
            return <AgentDetailPanel key={ar.agentId} agent={ar} onClose={() => setOpenAgent(null)} />
          })}

          {/* N. Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {action && (
              <button onClick={handleActionClick} onKeyDown={e => handleKeyDown(e, handleActionClick)} aria-expanded={showStudyPlan} aria-controls="study-plan-panel" aria-label={hasStudyPlan ? 'Toggle study plan' : actionState === 'loading' ? 'Creating study plan' : action} style={{ background: actionState === 'error' ? 'var(--red-bg, var(--s2))' : actionState === 'loading' ? 'var(--s2)' : 'var(--accent-bg)', border: `1px solid ${actionState === 'error' ? 'var(--red-dim, var(--b1))' : 'var(--accent-dim)'}`, padding: '5px 12px', borderRadius: 100, fontSize: 11, color: actionState === 'error' ? 'var(--red, var(--t1))' : 'var(--t0)', fontWeight: 500, cursor: actionState === 'loading' ? 'wait' : hasStudyPlan || rec?.actionRequest?.query ? 'pointer' : 'default', outline: 'none', transition: 'all 120ms', opacity: actionState === 'loading' ? 0.7 : 1 }} disabled={actionState === 'loading' || (!hasStudyPlan && !rec?.actionRequest?.query)}>
                {actionState === 'loading' ? 'Creating study plan\u2026' : actionState === 'error' ? 'Retry' : actionState === 'success' ? 'Plan ready \u2193' : hasStudyPlan ? (showStudyPlan ? 'Hide plan' : 'View study plan') : action}
              </button>
            )}
            {rec?.actionRequest?.query && !hasStudyPlan && actionState !== 'loading' && (
              <button onClick={() => { setActionState('loading'); clickedPlanCountRef.current = planCount; onGeneratePlan(rec.actionRequest!.query) }} style={{ background: 'var(--s1)', border: '1px solid var(--b0)', padding: '5px 12px', borderRadius: 100, fontSize: 11, color: 'var(--t1)', fontWeight: 500, cursor: 'pointer', outline: 'none', transition: 'all 120ms' }}>Create study plan</button>
            )}
            <button onClick={() => onGeneratePlan('What should I focus on next?')} style={{ background: 'var(--s1)', border: '1px solid var(--b0)', padding: '5px 12px', borderRadius: 100, fontSize: 11, color: 'var(--t1)', fontWeight: 500, cursor: 'pointer', outline: 'none', transition: 'all 120ms' }}>Ask follow-up</button>
          </div>
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid var(--b0)', padding: '7px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: confColor }}>{confidencePct}% confidence</span>
          <span style={{ fontSize: 11, color: 'var(--t2)' }}>Next review: 7 days</span>
        </div>
      </div>
    </div>
  )
}

function StudyPlanCard({ plan }: { plan: StudyPlan }) {
  const priorities = plan.priorities ?? []
  const profile = plan.studentProfile
  const confLabel = plan.confidence?.label
  const confValue = plan.confidence ? Math.round(plan.confidence.value * 100) : null
  const confColor = confLabel === 'high' ? 'var(--ok)' : confLabel === 'medium' ? 'var(--warn)' : 'var(--danger)'

  return (
    <div
      style={{
        marginTop: 14,
        background: 'var(--s1)',
        border: '1px solid var(--b0)',
        borderRadius: 'var(--r)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: 'var(--s3)',
          borderBottom: '1px solid var(--b0)',
          padding: '8px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '3px solid var(--accent)',
        }}
      >
        <div>
          <span
            style={{
              fontFamily: 'var(--font-data)',
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: '0.16em',
              color: 'var(--accent)',
            }}
          >
            PERSONALIZED STUDY PLAN
          </span>
          {confValue !== null && (
            <div style={{ fontSize: 10, color: confColor, marginTop: 2 }}>
              Plan confidence: {confLabel} ({confValue}%) — based on available evidence
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <span style={{ fontSize: 10, color: 'var(--t2)' }}>
            {plan.duration_days} days · {plan.daily_hours}h/day
            {profile?.hoursAreAssumed ? ' (assumed)' : ''}
          </span>
        </div>
      </div>

      {profile && (
        <div
          style={{
            padding: '8px 14px',
            borderBottom: '1px solid var(--b0)',
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          <span style={{ fontSize: 10, color: 'var(--t2)' }}>
            Academic risk: <strong style={{ color: 'var(--t0)' }}>{profile.riskLevel ?? 'not available'}</strong>
            {profile.weakAreas.length > 0 && (
              <> · Weak areas: <strong style={{ color: 'var(--t0)' }}>{profile.weakAreas.join(', ')}</strong></>
            )}
          </span>
          {profile.signalsUsed.length > 0 && (
            <span style={{ fontSize: 9, color: 'var(--t2)' }}>
              Signals used: {profile.signalsUsed.join(', ')}
            </span>
          )}
        </div>
      )}

      {priorities.length > 0 ? (
        <div
          style={{
            padding: '8px 14px',
            borderBottom: '1px solid var(--b0)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span style={{ fontSize: 10, color: 'var(--t2)', fontWeight: 600 }}>Priority subjects</span>
          {priorities.map((p) => (
            <div key={p.code} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)' }}>{p.subject}</span>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 3,
                    color: p.priorityLevel === 'HIGH' ? 'var(--danger)' : p.priorityLevel === 'MEDIUM' ? 'var(--warn)' : 'var(--ok)',
                    background: 'var(--s2)',
                    border: '1px solid var(--b0)',
                  }}
                >
                  {p.priorityLevel}
                </span>
                <span style={{ fontSize: 9, color: 'var(--t2)', fontFamily: 'var(--font-data)' }}>
                  {p.priorityScore}/100 · {p.allocatedMinutesPerDay} min/day
                </span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--t2)', lineHeight: 1.4 }}>
                {p.evidence.join(', ')}
              </div>
            </div>
          ))}
        </div>
      ) : (
        plan.priority_subjects.length > 0 && (
          <div
            style={{
              padding: '8px 14px',
              borderBottom: '1px solid var(--b0)',
              display: 'flex',
              gap: 6,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 10, color: 'var(--t2)', marginRight: 4 }}>Priority:</span>
            {plan.priority_subjects.map((s) => (
              <span
                key={s}
                style={{
                  fontSize: 9,
                  fontWeight: 500,
                  color: 'var(--t1)',
                  background: 'var(--s2)',
                  border: '1px solid var(--b0)',
                  padding: '2px 7px',
                  borderRadius: 4,
                  fontFamily: 'var(--font-data)',
                }}
              >
                {s}
              </span>
            ))}
          </div>
        )
      )}

      {plan.attendanceNote && (
        <div
          style={{
            padding: '6px 14px',
            borderBottom: '1px solid var(--b0)',
            background: 'var(--warn-bg, var(--s2))',
            fontSize: 10,
            color: 'var(--t1)',
            lineHeight: 1.4,
          }}
        >
          {plan.attendanceNote}
        </div>
      )}

      <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {plan.days.map((day) => (
          <div
            key={day.day}
            style={{
              background: 'var(--s0)',
              border: '1px solid var(--b0)',
              borderRadius: 'var(--r)',
              padding: '10px 12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-data)',
                    fontSize: 10,
                    fontWeight: 600,
                    color: 'var(--accent)',
                    background: 'var(--accent-bg)',
                    padding: '2px 7px',
                    borderRadius: 4,
                  }}
                >
                  DAY {day.day}
                </span>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)' }}>
                  {day.subject}
                </span>
                {day.phase && (
                  <span style={{ fontSize: 9, color: 'var(--t2)', background: 'var(--s2)', padding: '2px 6px', borderRadius: 3, border: '1px solid var(--b0)' }}>
                    {day.phase}
                  </span>
                )}
              </div>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--t2)',
                  fontFamily: 'var(--font-data)',
                }}
              >
                {day.duration_minutes}min
              </span>
            </div>

            {day.focus && (
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 9, color: 'var(--t2)', marginRight: 6 }}>Focus:</span>
                <span style={{ fontSize: 11, color: 'var(--t1)' }}>{day.focus}</span>
              </div>
            )}

            {day.topics.length > 0 && (
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 9, color: 'var(--t2)', marginRight: 6 }}>Topics:</span>
                {day.topics.map((t, i) => (
                  <span key={i} style={{ fontSize: 11, color: 'var(--t1)' }}>
                    {t}{i < day.topics.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>
            )}

            {day.tasks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {day.tasks.map((task, i) => (
                  <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--accent)', fontSize: 10, flexShrink: 0, marginTop: 2 }}>›</span>
                    <span style={{ fontSize: 11, color: 'var(--t1)', lineHeight: 1.4 }}>{task}</span>
                  </div>
                ))}
              </div>
            )}

            {day.expectedOutcome && (
              <div style={{ marginTop: 6 }}>
                <span style={{ fontSize: 9, color: 'var(--t2)', marginRight: 6 }}>Expected outcome:</span>
                <span style={{ fontSize: 11, color: 'var(--t1)', lineHeight: 1.4 }}>{day.expectedOutcome}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {plan.assumptions && plan.assumptions.length > 0 && (
        <div
          style={{
            padding: '8px 14px',
            borderTop: '1px solid var(--b0)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {plan.assumptions.map((a, i) => (
            <span key={i} style={{ fontSize: 9, color: 'var(--t2)', lineHeight: 1.4 }}>
              {a}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function LoadingCard() {
  const [dots, setDots] = useState('')
  useEffect(() => {
    const id = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '·'))
    }, 500)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="msg-enter" style={{ display: 'flex', justifyContent: 'flex-start' }}>
      <div
        style={{
          maxWidth: '88%',
          background: 'var(--s2)',
          border: '1px solid var(--b1)',
          borderLeft: '2px solid var(--accent)',
          borderRadius: '3px var(--r-lg) var(--r-lg) var(--r-lg)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'var(--s3)',
            borderBottom: '1px solid var(--b0)',
            padding: '9px 15px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 9, fontWeight: 500, letterSpacing: '0.18em', color: 'var(--accent)', opacity: 0.6 }}>
            AI ADVISOR
          </span>
          <span style={{ fontSize: 10, color: 'var(--t2)', opacity: 0.6 }}>Consulting agents{dots}</span>
        </div>
        <div style={{ padding: 16, width: 420, maxWidth: '100%' }}>
          {[
            { height: 14, width: '65%' },
            { height: 12, width: '82%' },
            { height: 12, width: '48%' },
          ].map((bar, i) => (
            <div
              key={i}
              style={{
                height: bar.height,
                width: bar.width,
                background: 'var(--b1)',
                borderRadius: 3,
                animation: 'pulse 1.4s ease-in-out infinite',
                marginBottom: i < 2 ? 8 : 0,
              }}
            />
          ))}
          <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 12 }}>Consulting agents{dots}</div>
        </div>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { authFetch } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [stream, setStream] = useState<StreamState | null>(null)
  const [streamError, setStreamError] = useState<string | null>(null)
  const [isListening, setIsListening] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastQueryRef = useRef<string | null>(null)
  const recognitionRef = useRef<any>(null)

  // Voice speech recognition
  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use Google Chrome or Edge.')
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setIsListening(false)
        if (textareaRef.current) {
          textareaRef.current.focus()
        }
      }

      recognition.onerror = () => {
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch {
      setIsListening(false)
    }
  }

  const prefill = (location.state as { query?: string } | null)?.query
  useEffect(() => {
    if (prefill) setInput(prefill)
  }, [prefill])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, stream])

  function handleTextareaChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = e.target.scrollHeight + 'px'
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const MAX_STREAM_ATTEMPTS = 3
  const RETRY_BASE_DELAY_MS = 500

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  /**
   * Streams a recommendation for `query`. Returns true when the stream
   * completed with a recommendation, false when it failed.
   *
   * Auto-retry policy (bounded exponential backoff): retry ONLY when the
   * connection failed before ANY event was received (no server work is
   * visible and nothing may have been persisted). A mid-stream drop after
   * events arrived is never auto-retried — the server already ran the
   * pipeline — instead we surface an error with a manual retry.
   */
  const runStream = useCallback(async (query: string, attempt: number): Promise<boolean> => {
    let receivedAnyEvent = false
    let completed = false
    try {
      const res = await authFetch(apiUrl('/api/recommend/stream'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })

      if (res.status === 401) {
        navigate('/login', { replace: true })
        return true
      }

      if (!res.ok || !res.body) throw new Error(`stream failed: ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      const handleEvent = (event: string, dataText: string) => {
        const data = JSON.parse(dataText)
        if (event === 'intent') {
          receivedAnyEvent = true
          setStream({ phase: 'agents', intent: data.intent, confidence: data.confidence })
        } else if (event === 'agent') {
          receivedAnyEvent = true
          setStream((prev) => ({ phase: 'finalizing', intent: prev?.intent, confidence: prev?.confidence, agents: data.agents }))
        } else if (event === 'recommendation') {
          receivedAnyEvent = true
          completed = true
          const recommendation: RecommendationData = data
          const aiMsg: Message = {
            id: crypto.randomUUID(),
            role: 'ai',
            content: recommendation?.action || 'Recommendation generated.',
            recommendation,
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, aiMsg])
          setStream(null)
        } else if (event === 'error') {
          receivedAnyEvent = true
          throw new Error(data.message || 'stream error')
        }
      }

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        let idx
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const chunk = buffer.slice(0, idx)
          buffer = buffer.slice(idx + 2)
          const eventLine = chunk.split('\n').find((l) => l.startsWith('event:'))
          const dataLine = chunk.split('\n').find((l) => l.startsWith('data:'))
          if (eventLine && dataLine) {
            handleEvent(eventLine.slice(7).trim(), dataLine.slice(6).trim())
          }
        }
      }
      return completed
    } catch (err) {
      // Connection-level failure before any event: bounded retry.
      if (!receivedAnyEvent && attempt < MAX_STREAM_ATTEMPTS - 1) {
        await delay(RETRY_BASE_DELAY_MS * 2 ** attempt)
        return runStream(query, attempt + 1)
      }
      return false
    }
  }, [authFetch, navigate])

  async function handleSubmit(queryOverride?: string) {
    const query = (queryOverride ?? input).trim()
    if (!query || loading) return

    // A fresh submit appends the user message; a manual retry keeps the
    // existing message (no duplicates).
    if (!streamError) {
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: query,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, userMsg])
    }

    lastQueryRef.current = query
    setInput('')
    setStreamError(null)
    setLoading(true)
    setStream({ phase: 'intent' })

    const ok = await runStream(query, 0)
    if (!ok) {
      setStreamError('The connection was interrupted. Your question was not answered — retry to continue.')
    }
    setStream(null)
    setLoading(false)
  }

  const empty = messages.length === 0

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 8px', display: 'flex', flexDirection: 'column' }}>
        {empty ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <MessageSquare size={32} color="var(--t3)" strokeWidth={1.5} />
            <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--t0)' }}>Your academic advisor</div>
            <div style={{ fontSize: 13, color: 'var(--t2)', textAlign: 'center', maxWidth: 320 }}>
              Ask anything about your attendance, marks, study plans, or career
            </div>
          </div>
        ) : (
          <>
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="msg-enter" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                  <div
                    style={{
                      maxWidth: '65%',
                      background: 'var(--s3)',
                      border: '1px solid var(--b1)',
                      borderRadius: 'var(--r-lg) var(--r-lg) 3px var(--r-lg)',
                      padding: '11px 15px',
                      fontSize: 14,
                      color: 'var(--t0)',
                      lineHeight: 1.6,
                    }}
                  >
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={m.id} style={{ marginBottom: 12 }}>
                  <AiResponseCard
                    message={m}
                    onGeneratePlan={handleSubmit}
                    chatLoading={loading}
                    chatError={streamError}
                    planCount={messages.filter(m2 => m2.role === 'ai' && m2.recommendation?.studyPlan).length}
                  />
                </div>
              ),
            )}
            {stream && <StreamingCard stream={stream} />}
            {streamError && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  background: 'var(--s2)',
                  border: '1px solid rgba(239,68,68,0.35)',
                  borderLeft: '2px solid var(--red)',
                  borderRadius: 'var(--r)',
                  padding: '10px 14px',
                  marginBottom: 12,
                }}
              >
                <span style={{ fontSize: 12, color: 'var(--t1)', lineHeight: 1.5 }}>{streamError}</span>
                <button
                  onClick={() => handleSubmit(lastQueryRef.current ?? undefined)}
                  disabled={loading}
                  style={{
                    flexShrink: 0,
                    background: 'var(--accent-bg)',
                    border: '1px solid var(--accent-dim)',
                    borderRadius: 'var(--r)',
                    padding: '6px 14px',
                    fontSize: 12,
                    fontWeight: 500,
                    color: 'var(--t0)',
                    cursor: loading ? 'default' : 'pointer',
                    opacity: loading ? 0.6 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) e.currentTarget.style.background = 'var(--accent-bg2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--accent-bg)'
                  }}
                >
                  Retry
                </button>
              </div>
            )}
            {loading && !stream && <LoadingCard />}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input area */}
      <div style={{ padding: '8px 24px 16px', display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--b0)', background: 'var(--s0)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea
            ref={textareaRef}
            value={input}
            placeholder="Ask your advisor anything…"
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              background: 'var(--s2)',
              border: '1px solid var(--b1)',
              borderRadius: 'var(--r-lg)',
              padding: '11px 14px',
              fontFamily: 'var(--font-ui)',
              fontSize: 14,
              color: 'var(--t0)',
              resize: 'none',
              overflow: 'hidden',
              minHeight: 44,
              maxHeight: 120,
              outline: 'none',
              transition: 'border-color 150ms',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--b1)')}
          />
          <button
            type="button"
            onClick={toggleListening}
            title={isListening ? 'Stop listening' : 'Speak your question'}
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--r)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: isListening ? '1px solid var(--accent)' : '1px solid var(--b1)',
              background: isListening ? 'var(--accent-bg2)' : 'var(--s2)',
              color: isListening ? 'var(--accent)' : 'var(--t1)',
              cursor: 'pointer',
              transition: 'all 150ms',
            }}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || loading}
            className="send-btn"
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--r)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Send size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => {
                setInput(chip)
                textareaRef.current?.focus()
              }}
              style={{
                fontSize: 10,
                color: 'var(--t2)',
                background: 'var(--s3)',
                border: '1px solid var(--b0)',
                padding: '4px 10px',
                borderRadius: 100,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                fontFamily: 'var(--font-ui)',
                transition: 'border-color 120ms, color 120ms, transform 120ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--b2)'
                e.currentTarget.style.color = 'var(--t1)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--b0)'
                e.currentTarget.style.color = 'var(--t2)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
