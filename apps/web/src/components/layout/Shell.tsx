import { ReactNode, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, BookOpen, Clock, ClipboardList, LayoutDashboard, LogOut, MessageSquare, Map, FileText } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { apiUrl } from '../../lib/api'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chat', label: 'Chat advisor', icon: MessageSquare },
  { to: '/roadmap', label: 'Study roadmap', icon: Map },
  { to: '/docs-qa', label: 'Syllabus & notes Q&A', icon: FileText },
  { to: '/subjects', label: 'My subjects', icon: BookOpen },
  { to: '/quiz', label: 'Mock test', icon: ClipboardList },
  { to: '/history', label: 'History', icon: Clock },
]

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/chat': 'Chat Advisor',
  '/roadmap': 'Study Plan & Visual Roadmap',
  '/docs-qa': 'Syllabus & Notes Q&A (RAG)',
  '/subjects': 'My Subjects',
  '/quiz': 'Mock Test',
  '/history': 'Recommendation History',
}

function titleFor(pathname: string): string {
  if (pathname.startsWith('/subjects/')) return 'Subject Details'
  if (pathname.startsWith('/quiz/')) return 'Quiz Results'
  return TITLES[pathname] ?? 'Advisor'
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { user, logout, authFetch } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Prefetch dashboard data on mount — turns the first dashboard visit
  // from a waterfall (auth → fetch → render) into a cache hit.
  useEffect(() => {
    if (!user) return
    queryClient.prefetchQuery({
      queryKey: ['dashboard', user.id],
      queryFn: async () => {
        const res = await authFetch(apiUrl('/api/dashboard'))
        if (!res.ok) throw new Error('Dashboard prefetch failed')
        return res.json()
      },
      staleTime: 30_000,
    })
  }, [user, queryClient, authFetch])

  function handleLogout() {
    logout().then(() => navigate('/login', { replace: true }))
  }

  // /subjects is prefix-matched so the detail page keeps it highlighted.
  function isNavActive(to: string): boolean {
    if (to === '/subjects') return pathname === '/subjects' || pathname.startsWith('/subjects/')
    if (to === '/quiz') return pathname === '/quiz' || pathname.startsWith('/quiz/')
    return pathname === to
  }

  const displayName = user?.name ?? 'Student'
  const regNumber = user?.registerNumber ?? ''

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: 'var(--s1)',
          borderRight: '1px solid var(--b0)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Logo block */}
        <div style={{ padding: '20px 20px 24px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--accent)',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: '0.2em',
              color: 'var(--accent)',
            }}
          >
            ADVISOR
          </span>
        </div>

        {/* Nav section */}
        <nav aria-label="Main navigation" style={{ flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isNavActive(to)
            return (
            <NavLink
              key={to}
              to={to}
              className={active ? 'nav-link nav-link-active' : 'nav-link'}
              aria-current={active ? 'page' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderRadius: 'var(--r)',
                fontSize: 13,
                fontWeight: 400,
                textDecoration: 'none',
                transition: 'background 120ms, color 120ms, border-color 120ms',
                outline: 'none',
              }}
            >
              <Icon size={15} strokeWidth={1.5} />
              {label}
            </NavLink>
            )
          })}
        </nav>

        {/* Student card */}
        <div
          style={{
            padding: '14px 16px',
            borderTop: '1px solid var(--b0)',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--accent-bg)',
              border: '1px solid var(--accent-dim)',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--accent)',
              fontFamily: 'var(--font-data)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {initials(displayName)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {displayName}
            </div>
            <div style={{ fontSize: 10, color: 'var(--t2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {regNumber || (user?.department ?? 'Student')}
            </div>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--t2)',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 'var(--r)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 120ms, background 120ms',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--red)'
              e.currentTarget.style.background = 'var(--s3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--t2)'
              e.currentTarget.style.background = 'none'
            }}
          >
            <LogOut size={14} strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
        {/* Topbar */}
        <header
          style={{
            height: 52,
            flexShrink: 0,
            borderBottom: '1px solid var(--b0)',
            background: 'var(--s0)',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)' }}>{titleFor(pathname)}</span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Bell size={16} color="var(--t2)" strokeWidth={1.5} />
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'var(--s3)',
                border: '1px solid var(--b1)',
                fontSize: 10,
                fontWeight: 600,
                color: 'var(--t0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {initials(displayName)}
            </div>
          </div>
        </header>

        {/* Main content */}
        <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {children}
        </main>
      </div>
    </div>
  )
}
