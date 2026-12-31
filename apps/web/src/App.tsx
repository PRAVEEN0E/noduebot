import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ReactNode } from 'react'
import Shell from './components/layout/Shell'
import DashboardPage from './pages/DashboardPage'
import ChatPage from './pages/ChatPage'
import SubjectPage from './pages/SubjectPage'
import SubjectsPage from './pages/SubjectsPage'
import HistoryPage from './pages/HistoryPage'
import QuizPage from './pages/QuizPage'
import QuizResultPage from './pages/QuizResultPage'
import RoadmapPage from './pages/RoadmapPage'
import DocumentQAPage from './pages/DocumentQAPage'
import LoginPage from './pages/LoginPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import { useAuth } from './lib/auth'
import './styles/tokens.css'
import './styles/global.css'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--s0)' }}>
        <div style={{ fontSize: 13, color: 'var(--t2)' }}>Checking session…</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

export default function App() {
  const { user } = useAuth()
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/*"
          element={
            <RequireAuth>
              <Shell key={user?.id}>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/student" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/roadmap" element={<RoadmapPage />} />
                  <Route path="/docs-qa" element={<DocumentQAPage />} />
                  <Route path="/subjects" element={<SubjectsPage />} />
                  <Route path="/subjects/:subjectId" element={<SubjectPage />} />
                  <Route path="/quiz" element={<QuizPage />} />
                  <Route path="/quiz/:mockTestId" element={<QuizResultPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                </Routes>
              </Shell>
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
