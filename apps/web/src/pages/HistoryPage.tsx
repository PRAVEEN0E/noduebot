import { useState } from 'react'
import { Clock } from 'lucide-react'
import { useHistory } from '../hooks/useHistory'
import { confidenceColor, formatTimestamp } from '../lib/format'

const GRID = '1fr 140px 180px 80px 100px'

function HistoryRow({ entry, expanded, onToggle }: { entry: any; expanded: boolean; onToggle: () => void }) {
  const confPct = Math.round(entry.confidenceScore * 100)
  const agents = entry.agentsUsed ?? []
  const shown = agents.slice(0, 3)
  const extra = agents.length - shown.length

  return (
    <>
      <div
        onClick={onToggle}
        role="button"
        aria-expanded={expanded}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
        style={{
          display: 'grid',
          gridTemplateColumns: GRID,
          padding: '12px 20px',
          borderBottom: expanded ? 'none' : '1px solid var(--b0)',
          cursor: 'pointer',
          transition: 'background 120ms',
          alignItems: 'center',
          gap: 8,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--s4)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        <span style={{ fontSize: 13, color: 'var(--t0)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {entry.query}
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 500,
            background: 'var(--blue-bg)',
            color: 'var(--blue)',
            border: '1px solid rgba(96,165,250,0.2)',
            padding: '3px 8px',
            borderRadius: 4,
            display: 'inline-block',
            width: 'fit-content',
          }}
        >
          {entry.detectedIntent}
        </span>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          {shown.map((a: string) => (
            <span
              key={a}
              style={{
                fontSize: 9,
                fontWeight: 500,
                color: 'var(--t2)',
                background: 'var(--s3)',
                border: '1px solid var(--b0)',
                padding: '2px 6px',
                borderRadius: 3,
                fontFamily: 'var(--font-data)',
              }}
            >
              {a}
            </span>
          ))}
          {extra > 0 && (
            <span
              style={{
                fontSize: 9,
                fontWeight: 500,
                color: 'var(--t2)',
                padding: '2px 6px',
                borderRadius: 3,
                fontFamily: 'var(--font-data)',
              }}
            >
              +{extra}
            </span>
          )}
        </div>
        <span style={{ fontFamily: 'var(--font-data)', fontSize: 12, color: confidenceColor(confPct) }}>{confPct}%</span>
        <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, color: 'var(--t2)' }}>{formatTimestamp(entry.createdAt)}</span>
      </div>
      {expanded && (
        <div
          style={{
            background: 'var(--s1)',
            borderTop: '1px solid var(--b0)',
            padding: '12px 20px',
            fontFamily: 'var(--font-data)',
            fontSize: 11,
            color: 'var(--t1)',
            maxHeight: 200,
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
          }}
        >
          {JSON.stringify(entry.fusedResponse, null, 2)}
        </div>
      )}
    </>
  )
}

export default function HistoryPage() {
  const { entries, hasMore, isLoading, isLoadingMore, isError, loadMore, refresh } = useHistory()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 500, color: 'var(--t0)' }}>Recommendation history</span>
        {!isLoading && !isError && (
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 12, color: 'var(--t2)' }}>
            {entries.length} loaded{hasMore ? '+' : ''}
          </span>
        )}
      </div>

      {isLoading ? (
        <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', padding: 24 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{ height: 10, width: `${92 - i * 10}%`, background: 'var(--b1)', borderRadius: 3, marginBottom: 16, animation: 'pulse 1.4s ease-in-out infinite' }}
            />
          ))}
        </div>
      ) : isError ? (
        <div
          style={{
            background: 'var(--s2)',
            border: '1px solid var(--b1)',
            borderRadius: 'var(--r-lg)',
            padding: 48,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 13, color: 'var(--t2)' }}>Could not load history. Check that the API is reachable.</div>
          <button
            onClick={() => refresh()}
            style={{
              background: 'var(--accent-bg)',
              border: '1px solid var(--accent-dim)',
              borderRadius: 'var(--r)',
              padding: '8px 16px',
              fontSize: 12,
              color: 'var(--t0)',
              cursor: 'pointer',
              transition: 'background 150ms',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-bg2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent-bg)')}
          >
            Retry
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div
          style={{
            background: 'var(--s2)',
            border: '1px solid var(--b1)',
            borderRadius: 'var(--r-lg)',
            padding: 48,
            textAlign: 'center',
          }}
        >
          <Clock size={28} color="var(--t3)" strokeWidth={1.5} style={{ margin: '0 auto' }} />
          <div style={{ fontSize: 13, color: 'var(--t2)', marginTop: 8 }}>No history yet</div>
        </div>
      ) : (
        <>
          <div style={{ background: 'var(--s2)', border: '1px solid var(--b1)', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: GRID,
                padding: '9px 20px',
                borderBottom: '1px solid var(--b1)',
                background: 'var(--s3)',
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: '0.1em',
                color: 'var(--t2)',
                textTransform: 'uppercase',
              }}
            >
              <span>Query</span>
              <span>Intent</span>
              <span>Agents</span>
              <span>Confidence</span>
              <span>Date</span>
            </div>
            {entries.map((entry) => (
              <HistoryRow
                key={entry.id}
                entry={entry}
                expanded={expandedId === entry.id}
                onToggle={() => setExpandedId((cur) => (cur === entry.id ? null : entry.id))}
              />
            ))}
          </div>
          {hasMore && (
            <button
              onClick={() => loadMore()}
              disabled={isLoadingMore}
              style={{
                marginTop: 16,
                padding: '10px 20px',
                background: 'var(--accent-bg)',
                border: '1px solid var(--accent-dim)',
                borderRadius: 'var(--r)',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--t0)',
                cursor: isLoadingMore ? 'default' : 'pointer',
                opacity: isLoadingMore ? 0.6 : 1,
                alignSelf: 'center',
                transition: 'background 150ms',
              }}
              onMouseEnter={(e) => {
                if (!isLoadingMore) e.currentTarget.style.background = 'var(--accent-bg2)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--accent-bg)'
              }}
            >
              {isLoadingMore ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </div>
  )
}
