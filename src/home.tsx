import { getRouteApi, Link } from '@tanstack/react-router'
import { BookOpen, Compass, GraduationCap, Medal, Sparkles, Target } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Dashboard, BadgeGallery, PracticeLibrary } from '@/components/classroom'
import { Flashcards } from '@/components/flashcards'
import { LessonDialog, Quiz } from '@/components/study-session'
import { HeaderActions } from '@/components/header-actions'
import { SpeakingPractice } from '@/components/speaking'
import { GoalCelebration } from '@/components/celebration'
import { lessons, type Lesson } from '@/lib/curriculum'
import { readProgress, storageKey, type Progress } from '@/lib/progress'

export type View = 'learn' | 'practice' | 'badges'

const route = getRouteApi('/')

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

export function Home() {
  const { view = 'learn' } = route.useSearch()
  const navigate = route.useNavigate()
  const [progress, setProgress] = useState(readProgress)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [quiz, setQuiz] = useState<{ id: string; attemptId: string } | null>(null)
  const [deck, setDeck] = useState<Lesson | null>(null)
  const [celebration, setCelebration] = useState<{ xp: number; key: number } | null>(null)
  const closeCelebration = useCallback(() => setCelebration(null), [])
  const lessonTrigger = useRef<HTMLElement | null>(null)

  // Keep progress in sync when KoreaGo is open in more than one tab.
  useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === storageKey || event.key === null) setProgress(readProgress()) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function updateProgress(next: Progress) {
    // Celebrate the moment today's XP reaches the goal (not when the goal is lowered below it).
    if (next.todayXp > progress.todayXp && progress.todayXp < progress.goal && next.todayXp >= next.goal) setCelebration({ xp: next.todayXp, key: Date.now() })
    setProgress(next)
  }

  function openLesson(next: Lesson) {
    lessonTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setLesson(next)
  }

  function startQuiz(id: string) {
    lessonTrigger.current = null
    setLesson(null)
    setDeck(null)
    setQuiz({ id, attemptId: crypto.randomUUID() })
    void navigate({ search: { view: 'practice' } })
    window.scrollTo({ top: 0 })
  }

  function startFlashcards(lessonId: string) {
    setQuiz(null)
    setDeck(lessons.find((entry) => entry.id === lessonId) ?? null)
    window.scrollTo({ top: 0 })
  }

  function resetSession() {
    setQuiz(null)
    setDeck(null)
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
            <div className="masthead-end"><HeaderActions /><div className="course-label"><KoreanFlag /><span>Korean</span></div></div>
          </div>
        </header>
        <main id="classroom-content" className="work-area" tabIndex={-1}>
          {view === 'learn' && <>
            <Intro label="KOREAN FOUNDATIONS" title="Your Korean journey." body="From your first Hangul letter to your first conversation." />
            <Dashboard progress={progress} onOpen={openLesson} onChange={updateProgress} />
          </>}
          {view === 'practice' && (quiz ? (quiz.id === 'speaking'
              ? <SpeakingPractice key={quiz.attemptId} onExit={() => setQuiz(null)} onSave={updateProgress} />
              : <Quiz key={quiz.attemptId} {...quiz} onExit={() => setQuiz(null)} onSave={updateProgress} />)
            : deck ? <Flashcards key={deck.id} lesson={deck} onExit={() => setDeck(null)} onPractice={() => startQuiz(deck.id)} />
            : <>
              <Intro label="KOREAN PRACTICE" title="Make it stick." body="Revisit a lesson, flip through flashcards, or train your ear." />
              <PracticeLibrary onStart={startQuiz} onFlashcards={startFlashcards} progress={progress} />
            </>)}
          {view === 'badges' && <>
            <Intro label="YOUR MILESTONES" title="Little wins, big steps." body="Collect badges as you learn, practice, and keep showing up." />
            <BadgeGallery progress={progress} onReset={updateProgress} />
          </>}
        </main>
      </div>
      {lesson && <LessonDialog key={lesson.id} lesson={lesson} completed={progress.completed.includes(lesson.id)}
        onClose={() => setLesson(null)} onRestoreFocus={() => lessonTrigger.current?.focus()} onSave={updateProgress} onPractice={() => startQuiz(lesson.id)} />}
      {celebration && <GoalCelebration key={celebration.key} xp={celebration.xp} onClose={closeCelebration} />}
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
