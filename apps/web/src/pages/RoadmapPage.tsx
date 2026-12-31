import { useState, useEffect } from 'react'
import { CheckCircle2, Circle, Clock, Download, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { apiUrl } from '../lib/api'
import { useSubjects } from '../hooks/useSubjects'
import { useDashboard } from '../hooks/useDashboard'

interface RoadmapTask {
  id: string
  day: number
  subject: string
  topic: string
  durationMinutes: number
  completed: boolean
}

interface RoadmapPlan {
  id: string
  title: string
  goal: string
  totalDays: number
  dailyHours: number
  tasks: RoadmapTask[]
}

const STORAGE_KEY = 'nodue_active_roadmap_v2'

export default function RoadmapPage() {
  const { authFetch, user } = useAuth()
  const storageKey = `${STORAGE_KEY}:${user!.id}`
  const [error, setError] = useState<string | null>(null)
  const { data: subjectsData } = useSubjects()
  const { data: dashboardData } = useDashboard()

  const [plan, setPlan] = useState<RoadmapPlan>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) return JSON.parse(saved)
    } catch {
      // ignore
    }
    return {
      id: 'plan-initial',
      title: 'Personalized Academic Mastery Roadmap',
      goal: 'Dynamic revision schedule driven by your live course enrollment and marks',
      totalDays: 7,
      dailyHours: 2.0,
      tasks: [],
    }
  })

  // Automatically construct plan tasks from the student's real enrolled subjects
  useEffect(() => {
    if (plan.id === 'plan-initial' && subjectsData?.subjects && subjectsData.subjects.length > 0) {
      const generatedTasks: RoadmapTask[] = []
      let day = 1
      subjectsData.subjects.forEach((s) => {
        const att = s.marks?.attendancePercent
        const mark = s.marks?.internalTotal
        const isPriority = (att != null && att < 75) || (mark != null && mark < 60)

        generatedTasks.push({
          id: `task-${s.subjectId}-1`,
          day: Math.min(day, 7),
          subject: s.name,
          topic: isPriority
            ? `Review high-priority units & assignments (Attendance: ${att}%, Marks: ${mark}/100)`
            : `Core syllabus revision & past model paper review`,
          durationMinutes: isPriority ? 75 : 45,
          completed: false,
        })
        day = day >= 7 ? 1 : day + 1
      })

      setPlan((prev) => ({
        ...prev,
        id: `plan-enrollment-${user!.id}`,
        title: dashboardData?.student?.name
          ? `${dashboardData.student.name}'s Academic Revision Plan`
          : 'Personalized Academic Revision Plan',
        tasks: generatedTasks,
      }))
    }
  }, [subjectsData, dashboardData, plan.id, user])

  const [activeDay, setActiveDay] = useState<number>(1)
  const [generating, setGenerating] = useState(false)
  const [newTopic, setNewTopic] = useState('')
  const [newSubject, setNewSubject] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(plan))
    } catch {
      // ignore
    }
  }, [plan, storageKey])

  const toggleTask = (taskId: string) => {
    setPlan((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }))
  }

  const addTask = () => {
    if (!newTopic.trim()) return
    const task: RoadmapTask = {
      id: `custom-${Date.now()}`,
      day: activeDay,
      subject: newSubject.trim() || 'General Study',
      topic: newTopic.trim(),
      durationMinutes: 45,
      completed: false,
    }
    setPlan((prev) => ({
      ...prev,
      tasks: [...prev.tasks, task],
    }))
    setNewTopic('')
    setNewSubject('')
  }

  const deleteTask = (taskId: string) => {
    setPlan((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }))
  }

  const generateWithAI = async () => {
    setGenerating(true)
    setError(null)
    try {
      const res = await authFetch(apiUrl('/api/recommend'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'Generate an intensive 7-day study plan and roadmap for my weak subjects' }),
      })
      if (!res.ok) throw new Error('Could not generate a roadmap. Please retry.')
      if (res.ok) {
        const data = await res.json()
        const studyPlan = data.studyPlan
        if (!studyPlan?.days?.length) throw new Error('No study plan was returned. Add academic data and retry.')
        if (studyPlan && studyPlan.days?.length > 0) {
          const newTasks: RoadmapTask[] = []
          let dayCounter = 1
          for (const p of studyPlan.days) {
            newTasks.push({
              id: `ai-${Date.now()}-${dayCounter}`,
              day: p.day,
              subject: p.subject,
              topic: p.tasks.join('; '),
              durationMinutes: p.duration_minutes,
              completed: false,
            })
            dayCounter++
          }
          if (newTasks.length > 0) {
            setPlan({
              id: `plan-ai-${Date.now()}`,
              title: 'AI Personalized Performance Roadmap',
              goal: 'Target identified risk areas and syllabus requirements',
              totalDays: 7,
              dailyHours: studyPlan.daily_hours || 2,
              tasks: newTasks,
            })
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Roadmap generation failed')
    } finally {
      setGenerating(false)
    }
  }

  // Export to standard iCalendar (.ics) format
  const exportToICS = () => {
    let ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EduFusion//Student Roadmap//EN',
      'CALSCALE:GREGORIAN',
    ]

    const startDate = new Date()

    plan.tasks.forEach((task) => {
      const taskDate = new Date(startDate)
      taskDate.setDate(startDate.getDate() + (task.day - 1))
      const dateStr = taskDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
      
      ics.push(
        'BEGIN:VEVENT',
        `UID:roadmap-${task.id}@edufusion.ai`,
        `DTSTAMP:${dateStr}`,
        `DTSTART:${dateStr}`,
        `SUMMARY:[Study] ${task.subject}: ${task.topic}`,
        `DESCRIPTION:${task.durationMinutes} min study task for ${task.subject}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      )
    })

    ics.push('END:VCALENDAR')
    const blob = new Blob([ics.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.setAttribute('download', `Study_Roadmap_${plan.totalDays}_Days.ics`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const completedCount = plan.tasks.filter((t) => t.completed).length
  const progressPercent = plan.tasks.length > 0 ? Math.round((completedCount / plan.tasks.length) * 100) : 0
  const dayTasks = plan.tasks.filter((t) => t.day === activeDay)

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {error && <p role="alert">{error}</p>}
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span style={{ fontFamily: 'var(--font-data)', fontSize: 10, letterSpacing: '0.15em', color: 'var(--accent)', textTransform: 'uppercase' }}>
              Academic Planning
            </span>
            <span style={{ fontSize: 11, color: 'var(--t2)', background: 'var(--s2)', padding: '2px 8px', borderRadius: 100 }}>
              {plan.totalDays} Days · {plan.dailyHours}h / day
            </span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--t0)', margin: 0 }}>
            {plan.title}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--t2)', marginTop: 4 }}>
            {plan.goal}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={generateWithAI}
            disabled={generating}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r)',
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 500,
              cursor: generating ? 'default' : 'pointer',
              opacity: generating ? 0.7 : 1,
            }}
          >
            <Sparkles size={14} />
            {generating ? 'Optimizing Plan…' : 'AI Sync with Syllabus'}
          </button>

          <button
            onClick={exportToICS}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--s2)',
              border: '1px solid var(--b1)',
              borderRadius: 'var(--r)',
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--t0)',
              cursor: 'pointer',
            }}
          >
            <Download size={14} />
            Export to Calendar (.ics)
          </button>
        </div>
      </div>

      {/* Progress Bar Card */}
      <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--t0)' }}>Roadmap Completion</span>
            <span style={{ fontSize: 11, color: 'var(--t2)' }}>({completedCount} of {plan.tasks.length} tasks completed)</span>
          </div>
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 14, fontWeight: 600, color: 'var(--accent)' }}>
            {progressPercent}%
          </span>
        </div>
        <div style={{ width: '100%', height: 6, background: 'var(--s3)', borderRadius: 100, overflow: 'hidden' }}>
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: 'var(--accent)',
              transition: 'width 300ms ease',
            }}
          />
        </div>
      </div>

      {/* Day Selector Pills */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {Array.from({ length: plan.totalDays }, (_, i) => i + 1).map((d) => {
          const tasksForDay = plan.tasks.filter((t) => t.day === d)
          const allDone = tasksForDay.length > 0 && tasksForDay.every((t) => t.completed)
          const isActive = d === activeDay

          return (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: 84,
                padding: '10px 12px',
                borderRadius: 'var(--r)',
                background: isActive ? 'var(--accent-bg2)' : 'var(--s1)',
                border: isActive ? '1px solid var(--accent)' : '1px solid var(--b0)',
                cursor: 'pointer',
                transition: 'all 150ms',
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 500, color: isActive ? 'var(--accent)' : 'var(--t1)' }}>
                Day {d}
              </span>
              <span style={{ fontSize: 10, color: allDone ? 'var(--ok)' : 'var(--t2)', marginTop: 2 }}>
                {allDone ? 'Done' : `${tasksForDay.length} task${tasksForDay.length === 1 ? '' : 's'}`}
              </span>
            </button>
          )
        })}
      </div>

      {/* Day Tasks List */}
      <div style={{ background: 'var(--s1)', border: '1px solid var(--b0)', borderRadius: 'var(--r)', padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--t0)', margin: 0 }}>
            Day {activeDay} Schedule
          </h2>
          <span style={{ fontSize: 11, color: 'var(--t2)' }}>
            {dayTasks.length} task(s) scheduled
          </span>
        </div>

        {dayTasks.length === 0 ? (
          <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--t2)', fontSize: 13 }}>
            No tasks scheduled for Day {activeDay}. Add one below!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {dayTasks.map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: t.completed ? 'var(--s2)' : 'var(--s0)',
                  border: '1px solid var(--b0)',
                  borderRadius: 'var(--r)',
                  transition: 'background 120ms',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                  <button
                    onClick={() => toggleTask(t.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.completed ? 'var(--ok)' : 'var(--t2)' }}
                  >
                    {t.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: t.completed ? 'var(--t2)' : 'var(--t0)',
                          textDecoration: t.completed ? 'line-through' : 'none',
                        }}
                      >
                        {t.topic}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                      <span style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-data)' }}>
                        {t.subject}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--t2)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} /> {t.durationMinutes} mins
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteTask(t.id)}
                  style={{ background: 'none', border: 'none', color: 'var(--t2)', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Task Quick Row */}
        <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Subject (e.g. Operating Systems)"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            style={{
              flex: '1 1 180px',
              background: 'var(--s2)',
              border: '1px solid var(--b1)',
              borderRadius: 'var(--r)',
              padding: '8px 12px',
              fontSize: 12,
              color: 'var(--t0)',
              outline: 'none',
            }}
          />
          <input
            type="text"
            placeholder="Topic to study..."
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            style={{
              flex: '2 1 280px',
              background: 'var(--s2)',
              border: '1px solid var(--b1)',
              borderRadius: 'var(--r)',
              padding: '8px 12px',
              fontSize: 12,
              color: 'var(--t0)',
              outline: 'none',
            }}
          />
          <button
            onClick={addTask}
            disabled={!newTopic.trim()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r)',
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 500,
              cursor: newTopic.trim() ? 'pointer' : 'default',
              opacity: newTopic.trim() ? 1 : 0.6,
            }}
          >
            <Plus size={14} />
            Add Task
          </button>
        </div>
      </div>
    </div>
  )
}
