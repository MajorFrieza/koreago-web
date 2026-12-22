import { createFileRoute, Link } from '@tanstack/react-router'
import { BookOpen, Compass, GraduationCap, Medal, Sparkles, Target } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Dashboard, BadgeGallery, PracticeLibrary } from '@/components/classroom'
import { LessonDialog, Quiz } from '@/components/study-session'
import type { Lesson } from '@/lib/curriculum'
import { loadProgress } from '@/lib/progress.functions'
import { emptyProgress, type Progress } from '@/lib/progress'
import './classroom.css'

type View = 'learn' | 'practice' | 'badges'

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { view?: View } => ({
    view: search.view === 'practice' || search.view === 'badges' ? search.view : undefined,
  }),
  component: Home,
})

const sections = [
  { view: 'learn', label: 'Learn', Icon: BookOpen },
  { view: 'practice', label: 'Practice', Icon: Target },
  { view: 'badges', label: 'Badges', Icon: Medal },
] as const

function KoreanFlag() {
  return (
    <svg viewBox="0 0 32 32" className="korean-flag" aria-hidden="true">
      <circle cx="16" cy="16" r="15.5" fill="white" stroke="#ebe7f3" />
      <g transform="rotate(30 16 16)">
        <circle cx="16" cy="16" r="6.3" fill="#465daf" />
        <path d="M9.7 16a6.3 6.3 0 0 1 12.6 0 3.15 3.15 0 0 1-6.3 0 3.15 3.15 0 0 0-6.3 0Z" fill="#eb6677" />
      </g>
      <path d="m7 9 3-3m-2 4 3-3m11 1 3 3m-2-4 3 3M7 22l3 3m-2-4 3 3m11-1 3-3m-2 4 3-3" stroke="#302842" strokeWidth=".9" strokeLinecap="round" />
    </svg>
  )
}

function Home() {
  const { view = 'learn' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [progress, setProgress] = useState(emptyProgress)
  const [progressStatus, setProgressStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [quiz, setQuiz] = useState<{ id: string; attemptId: string } | null>(null)
  const progressRequest = useRef(0)
  const lessonTrigger = useRef<HTMLElement | null>(null)

  const refresh = useCallback(async () => {
    const request = ++progressRequest.current
    setProgressStatus('loading')
    try {
      const next = await loadProgress()
      if (request !== progressRequest.current) return
      setProgress(next)
      setProgressStatus('ready')
    } catch {
      if (request === progressRequest.current) setProgressStatus('error')
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  function updateProgress(next: Progress) {
    progressRequest.current += 1
    setProgress(next)
    setProgressStatus('ready')
  }

  function openLesson(next: Lesson) {
    lessonTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setLesson(next)
  }

  function startQuiz(id: string) {
    lessonTrigger.current = null
    setLesson(null)
    setQuiz({ id, attemptId: crypto.randomUUID() })
    void navigate({ search: { view: 'practice' } })
  }

  function resetSession() {
    setQuiz(null)
    setLesson(null)
  }

  return (
    <div className="classroom">
      <a className="skip-link" href="#classroom-content">Skip to content</a>
      <aside className="side-rail">
        <Link to="/" search={{}} onClick={resetSession} className="wordmark" aria-label="KoreaGo home">
          <span className="brand-mark" aria-hidden="true">한</span>
          <span>Korea<span className="brand-end">Go</span><span className="brand-period">.</span></span>
        </Link>
        <div className="navigation">
          <div className="rail-label">WORKSPACE</div>
          <nav aria-label="Classroom">
            {sections.map(({ view: key, label, Icon }) => (
              <Link key={key} to="/" search={key === 'learn' ? {} : { view: key }} onClick={resetSession}
                className={`nav-item${key === view ? ' is-current' : ''}`} aria-current={key === view ? 'page' : undefined} activeOptions={{ exact: true, includeSearch: true }}>
                <Icon size={19} strokeWidth={1.85} aria-hidden="true"/><span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>
        <div className="rail-bottom">
          <div className="rail-note">
            <Sparkles size={18} aria-hidden="true" />
            <p lang="ko">조금씩, 매일.</p>
            <span>A little, every day.</span>
          </div>
          <span className="rail-caption">MADE FOR CURIOUS LEARNERS</span>
        </div>
      </aside>
      <div className="workspace">
        <header className="masthead">
          <div className="masthead-inner">
            <div className="breadcrumb"><Compass size={17} aria-hidden="true" /> <span>My classroom</span><span className="crumb-divider">/</span><strong>{sections.find((item) => item.view === view)?.label}</strong></div>
            <div className="course-label"><KoreanFlag /><span>Korean</span></div>
          </div>
        </header>
        <main id="classroom-content" className="work-area" tabIndex={-1}>
          {progressStatus === 'error' && <div className="save-notice" role="status">We couldn’t load your saved progress. <button onClick={() => void refresh()}>Try again</button></div>}
          {view === 'learn' && <>
            <Intro label="KOREAN FOUNDATIONS" title="Your Korean journey." body="From your first Hangul letter to your first conversation." />
            <Dashboard progress={progress} loading={progressStatus === 'loading'} onOpen={openLesson} />
          </>}
          {view === 'practice' && (quiz ? <Quiz key={quiz.attemptId} {...quiz} onExit={() => setQuiz(null)} onSave={updateProgress} /> : <>
            <Intro label="KOREAN PRACTICE" title="Make it stick." body="Revisit a lesson or mix topics to see what you remember." />
            <PracticeLibrary onStart={startQuiz} progress={progress} />
          </>)}
          {view === 'badges' && <>
            <Intro label="YOUR MILESTONES" title="Little wins, big steps." body="Collect badges as you learn, practice, and keep showing up." />
            <BadgeGallery progress={progress} />
          </>}
        </main>
      </div>
      {lesson && <LessonDialog key={lesson.id} lesson={lesson} completed={progress.completed.includes(lesson.id)}
        onClose={() => setLesson(null)} onRestoreFocus={() => lessonTrigger.current?.focus()} onSave={updateProgress} onPractice={() => startQuiz(lesson.id)} />}
    </div>
  )
}

function Intro({ label, title, body }: { label: string; title: string; body: string }) {
  return <div className="page-intro">
    <div className="eyebrow"><GraduationCap size={16} strokeWidth={1.9} aria-hidden="true" />{label}</div>
    <h1>{title}</h1>
    <p>{body}</p>
  </div>
}
