import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Award, BookA, BookOpen, Brain, CalendarCheck, Ear, Eraser, Check, ChevronRight, CircleCheck, Clock3, Flame, GraduationCap, Headphones, Layers, LockKeyhole, Mic, Play, Puzzle, Repeat, RotateCcw, ScanText, Sparkles, Star, Target, Trophy, Zap } from 'lucide-react'
import { useState } from 'react'
import { finalTest, lessons, quizTitles, sentences, type Lesson } from '@/lib/curriculum'
import { addDays, clearAfterText, goalOptions, localDay, resetProgress, reviewSteps, setGoal, type Progress } from '@/lib/progress'
import { canRecognizeSpeech } from '@/lib/recognition'
import { useKoreanVoice } from '@/lib/speech'
import { SyllableBuilder } from './syllable-builder'

const hangulLessonIds = ['hangul', 'hangul-plus', 'batchim']

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const badges = [
  { title: 'First Steps', description: 'Complete your first lesson.', Icon: Star, tone: 'violet', earned: (progress: Progress) => progress.completed.length >= 1 },
  { title: 'On a Roll', description: 'Practice or learn five days in a row.', Icon: Flame, tone: 'coral', earned: (progress: Progress) => progress.longestStreak >= 5 },
  { title: 'Quiz Expert', description: 'Get every answer right in a quiz.', Icon: Target, tone: 'mint', earned: (progress: Progress) => progress.perfectQuiz },
  { title: 'Korean Foundations', description: `Finish all ${lessons.length} lessons.`, Icon: BookOpen, tone: 'butter', earned: (progress: Progress) => progress.completed.length === lessons.length },
  { title: 'Ten-Day Habit', description: 'Practice or learn ten days in a row.', Icon: Zap, tone: 'coral', earned: (progress: Progress) => progress.longestStreak >= 10 },
  { title: 'Gold Star', description: 'Score 80% or more on the final test.', Icon: Award, tone: 'mint', earned: (progress: Progress) => progress.bestFinalPercent >= 80 },
  { title: 'Hangul Reader', description: 'Finish the three Hangul lessons.', Icon: ScanText, tone: 'violet', earned: (progress: Progress) => hangulLessonIds.every((id) => progress.completed.includes(id)) },
  { title: 'Good Ears', description: 'Get every letter right in a Hangul sounds round.', Icon: Ear, tone: 'mint', earned: (progress: Progress) => (progress.best.letters ?? 0) === 100 },
  { title: 'Fluent Reader', description: 'Score 80% or more in reading practice.', Icon: BookA, tone: 'sky', earned: (progress: Progress) => (progress.best.reading ?? 0) >= 80 },
  { title: 'Clean Slate', description: 'Clear 10 questions from your mistakes.', Icon: Eraser, tone: 'coral', earned: (progress: Progress) => progress.clearedMistakes >= 10 },
  { title: 'Clear Voice', description: 'Say every word right in a speaking practice round.', Icon: Mic, tone: 'rose', earned: (progress: Progress) => (progress.best.speaking ?? 0) === 100 },
  { title: 'Goal Getter', description: 'Reach your daily goal seven days in a row.', Icon: CalendarCheck, tone: 'butter', earned: (progress: Progress) => progress.longestGoalStreak >= 7 },
] as const

export function Dashboard({ progress, onOpen, onChange }: { progress: Progress; onOpen: (lesson: Lesson) => void; onChange: (next: Progress) => void }) {
  const next = lessons.find((lesson) => !progress.completed.includes(lesson.id))
  const activeLesson = next ?? lessons[0]
  const nextNumber = lessons.indexOf(activeLesson) + 1
  const earned = badges.filter((badge) => badge.earned(progress)).length
  return (
    <div className="study-grid">
      <div className="study-main">
        <section className="lesson-hero" aria-label={next ? 'Next lesson' : 'Review lessons'}>
          <div className="hero-art" aria-hidden="true">
            <img src={asset('img/seoul-900.webp')}
              srcSet={`${asset('img/seoul-480.webp')} 480w, ${asset('img/seoul-900.webp')} 900w`}
              sizes="(max-width: 600px) 280px, 500px" width={1152} height={864} alt="" fetchPriority="high" />
          </div>
          <div className="hero-copy">
            <span className="hero-tag"><Sparkles size={13} aria-hidden="true" />{next ? 'UP NEXT' : 'PATH COMPLETE'}</span>
            <p className="hero-index">LESSON {String(nextNumber).padStart(2, '0')}</p>
            <h2>{activeLesson.title}</h2>
            <p className="hero-summary">{next ? activeLesson.summary : 'All lessons done. Ready for the final test?'}</p>
            <button className="button-primary" onClick={() => onOpen(activeLesson)}><Play size={15} fill="currentColor" aria-hidden="true" />{next ? 'Start lesson' : 'Review lesson'}<ArrowRight className="button-tail" size={17} aria-hidden="true" /></button>
          </div>
        </section>
        <section className="path-section" aria-labelledby="path-title">
          <div className="section-heading">
            <div><h2 id="path-title">Learning path</h2><p>Start with Hangul and work up to everyday Korean.</p></div>
            <span className="count-pill"><Layers size={14} aria-hidden="true" />{lessons.length} lessons</span>
          </div>
          <ol className="lesson-list">
            {lessons.map((lesson, index) => {
              const done = progress.completed.includes(lesson.id)
              const current = lesson.id === next?.id
              return <li key={lesson.id}>
                <button type="button" className={`lesson-row${current ? ' is-next' : ''}`} onClick={() => onOpen(lesson)}>
                  <span className={`lesson-glyph tone-${lesson.tone}`} aria-hidden="true">{lesson.glyph}</span>
                  <span className="lesson-copy"><span className="lesson-number">LESSON {String(index + 1).padStart(2, '0')}</span><strong>{lesson.title}</strong><span className="lesson-summary">{lesson.summary}</span></span>
                  <span className="lesson-time"><Clock3 size={14} aria-hidden="true" />{lesson.minutes} min</span>
                  <span className={`row-action${done ? ' is-done' : ''}`}>
                    {done ? <><Check size={17} aria-hidden="true" /><span className="sr-only">Completed</span></> : current ? <Play size={15} fill="currentColor" aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                  </span>
                </button>
              </li>
            })}
          </ol>
        </section>
        <SyllableBuilder />
      </div>
      <aside className="study-rail" aria-label="Your learning stats">
        <ProgressCard progress={progress} />
        <DailyGoalCard progress={progress} onChange={onChange} />
        <section className="side-card badges-card">
          <div className="side-card-title"><span className="small-icon tone-butter"><Trophy size={19} aria-hidden="true" /></span><div><h2>Badge collection</h2><p>{earned} of {badges.length} earned</p></div></div>
          <div className="badge-preview">
            {badges.slice(0, 3).map(({ title, Icon, tone, earned }) => <div key={title} title={earned(progress) ? `${title}, earned` : `${title}, not yet earned`} className={`badge-coin tone-${tone}${earned(progress) ? '' : ' is-unearned'}`}><Icon size={21} aria-hidden="true" /></div>)}
          </div>
          <Link to="/" search={{ view: 'badges' }} className="text-link">View all badges <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
        <section className="side-callout"><span className="small-icon tone-violet"><Target size={19} aria-hidden="true" /></span><div><h2>Ready to practice?</h2><p>{progress.dueWords ? `${progress.dueWords} ${progress.dueWords === 1 ? 'word is' : 'words are'} due for review.` : 'Try a quick quiz.'}</p></div><Link to="/" search={{ view: 'practice' }} aria-label="Go to practice" className="callout-link"><ArrowUpRight size={18} aria-hidden="true" /></Link></section>
      </aside>
    </div>
  )
}

/** When the next spaced review is due, in words: "tomorrow", "on Friday" within a week, or "on Jan 14". */
export function whenDue(day: string, today = new Date()) {
  const todayDay = localDay(today)
  if (day <= addDays(todayDay, 1)) return 'tomorrow'
  const date = new Date(`${day}T00:00:00Z`)
  if (day < addDays(todayDay, 7)) return `on ${date.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}`
  return `on ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}`
}

const stepsText = `${reviewSteps.slice(1, -1).join(', ')} and ${reviewSteps.at(-1)}`

const weekday = (day: string, style: 'narrow' | 'long') => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { weekday: style, timeZone: 'UTC' })

export function DailyGoalCard({ progress, onChange }: { progress: Progress; onChange: (next: Progress) => void }) {
  const { goal, todayXp, week } = progress
  const [error, setError] = useState(false)
  const percent = Math.min(100, Math.round(todayXp * 100 / goal))
  const met = todayXp >= goal
  const label = goalOptions.find(({ xp }) => xp === goal)?.label

  function choose(xp: number) {
    try {
      onChange(setGoal(xp))
      setError(false)
    } catch {
      setError(true)
    }
  }

  return (
    <section className={`side-card goal-card${met ? ' is-met' : ''}`}>
      <div className="side-card-title"><span className="small-icon tone-mint"><CalendarCheck size={19} aria-hidden="true" /></span><div><h2>Daily goal</h2><p>{label} · {goal} XP a day</p></div></div>
      <div className="goal-today">
        <div className="progress-ring is-small" role="progressbar" aria-label="XP earned today" aria-valuenow={todayXp} aria-valuemin={0} aria-valuemax={goal}>
          <svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="48" /><circle className="ring-value" cx="56" cy="56" r="48" pathLength="100" strokeDasharray={`${percent} 100`} strokeOpacity={percent ? 1 : 0} /></svg>
          <div><strong>{todayXp}</strong><span>OF {goal} XP</span></div>
        </div>
        <p role="status">{met ? <><strong>Goal reached today.</strong> Nice work!</> : <><strong>{goal - todayXp} XP to go</strong> today. A lesson is 10 XP, and each right answer is 5.</>}</p>
      </div>
      <ol className="goal-week" aria-label="The last seven days">
        {week.map(({ day, xp, met: dayMet }, index) => <li key={day} className={`${dayMet ? 'is-met' : ''}${index === 6 ? ' is-today' : ''}`}>
          <span className="goal-dot" aria-hidden="true">{dayMet && <Check size={12} strokeWidth={3} />}</span>
          <span aria-hidden="true">{weekday(day, 'narrow')}</span>
          <span className="sr-only">{index === 6 ? 'Today' : weekday(day, 'long')}: {xp} XP, {dayMet ? 'goal met' : 'goal not met'}</span>
        </li>)}
      </ol>
      <div className="goal-options" role="group" aria-label="Choose a daily goal">
        {goalOptions.map(({ xp, label: name }) => <button key={xp} type="button" aria-pressed={xp === goal} className={xp === goal ? 'is-selected' : ''} onClick={() => choose(xp)}>
          <strong>{name}</strong><span>{xp} XP</span>
        </button>)}
      </div>
      {error && <p className="form-error" role="alert">Your browser didn’t let KoreaGo save your goal. Check that site storage isn’t blocked, then try again.</p>}
    </section>
  )
}

function ProgressCard({ progress }: { progress: Progress }) {
  const percent = Math.round(progress.completed.length * 100 / lessons.length)
  return (
    <section className="side-card progress-card">
      <div className="side-card-title"><span className="small-icon tone-violet"><CircleCheck size={19} aria-hidden="true" /></span><div><h2>Your progress</h2><p>Korean foundations</p></div></div>
      <div className="progress-center">
        <div className="progress-ring" role="progressbar" aria-label="Course completion" aria-valuenow={percent}>
          <svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="48" /><circle className="ring-value" cx="56" cy="56" r="48" pathLength="100" strokeDasharray={`${percent} 100`} strokeOpacity={percent ? 1 : 0} /></svg>
          <div><strong>{percent}%</strong><span>COMPLETE</span></div>
        </div>
        <p><strong>{progress.completed.length} of {lessons.length}</strong> lessons completed</p>
      </div>
      <div className="stats-grid">
        <div><span className="stat-icon tone-coral"><Flame size={16} aria-hidden="true" /></span><strong>{progress.streak}</strong><span>Day streak</span></div>
        <div><span className="stat-icon tone-violet"><Zap size={16} aria-hidden="true" /></span><strong>{progress.xp}</strong><span>Total XP</span></div>
      </div>
    </section>
  )
}

export function BadgeGallery({ progress, onReset }: { progress: Progress; onReset: (next: Progress) => void }) {
  const [confirming, setConfirming] = useState(false)
  return <>
  <section className="badge-gallery" aria-label="All badges">
    {badges.map(({ title, description, Icon, tone, earned }) => {
      const unlocked = earned(progress)
      return <article className="side-card gallery-badge" key={title}>
        <span className={`badge-coin tone-${tone}${unlocked ? '' : ' is-unearned'}`}><Icon size={27} aria-hidden="true" /></span>
        <h2>{title}</h2><p>{description}</p>
        <span className={`count-pill${unlocked ? ' unlocked' : ''}`}>{unlocked ? <Check size={14} aria-hidden="true" /> : <LockKeyhole size={13} aria-hidden="true" />}{unlocked ? 'Earned' : 'Not yet earned'}</span>
      </article>
    })}
  </section>
  <section className="reset-card" aria-labelledby="reset-title">
    <div><h2 id="reset-title">Start over</h2><p>Your progress is saved in this browser only. Clearing your browser data also removes it.</p></div>
    {confirming
      ? <div className="reset-actions"><span role="status">Erase all lessons, quiz scores and badges?</span>
        <button className="button-secondary" onClick={() => setConfirming(false)}>Keep my progress</button>
        <button className="button-danger" onClick={() => { onReset(resetProgress()); setConfirming(false) }}>Yes, reset</button></div>
      : <button className="button-secondary" onClick={() => setConfirming(true)}><RotateCcw size={15} aria-hidden="true" /> Reset progress</button>}
  </section>
  </>
}

export function PracticeLibrary({ onStart, onFlashcards, progress }: { onStart: (id: string) => void; onFlashcards: (lessonId: string) => void; progress: Progress }) {
  const { status: voiceStatus } = useKoreanVoice()
  const [speechInput] = useState(canRecognizeSpeech)
  const { dueWords, reviewWords, nextReview } = progress
  return <div className="study-grid">
    <div className="study-main">
      <section className="practice-feature is-spaced">
        <span className="small-icon tone-teal"><Brain size={21} aria-hidden="true" /></span>
        <h2>Spaced review</h2>
        {dueWords ? <p>{dueWords} {dueWords === 1 ? 'word is' : 'words are'} due today. Words from your finished lessons come back after a day, then {stepsText} days, so they stick.</p>
          : reviewWords ? <p>All caught up. Your next words come back {nextReview ? whenDue(nextReview) : 'soon'}.</p>
            : <p>Finish a lesson and its words come back here the next day, then after {stepsText} days, so they stick.</p>}
        <div className="final-meta">
          <button className="button-primary" onClick={() => onStart('spaced')} disabled={!dueWords}>Review due words <ArrowRight size={17} aria-hidden="true" /></button>
          {dueWords > 0 && <span className="count-pill">{dueWords} due</span>}
        </div>
      </section>
      <section className="practice-feature">
        <span className="small-icon tone-violet"><Target size={21} aria-hidden="true" /></span>
        <h2>Mixed review</h2><p>{lessons.length} questions, one from each lesson. A little bit of everything.</p>
        <button className="button-primary" onClick={() => onStart('review')}>Start review <ArrowRight size={17} aria-hidden="true" /></button>
      </section>
      <section className="practice-feature is-mistakes">
        <span className="small-icon tone-coral"><Repeat size={21} aria-hidden="true" /></span>
        <h2>Review your mistakes</h2>
        {progress.mistakes
          ? <p>Questions you missed in any quiz wait here. Answer one right {clearAfterText} in a row to clear it.</p>
          : <p>Nothing to review yet. Questions you miss in any quiz will show up here, so you can try them again.</p>}
        <div className="final-meta">
          <button className="button-primary" onClick={() => onStart('mistakes')} disabled={!progress.mistakes}>Review mistakes <ArrowRight size={17} aria-hidden="true" /></button>
          {progress.mistakes > 0 && <span className="count-pill">{progress.mistakes} to review</span>}
        </div>
      </section>
      <section className="practice-feature is-listening">
        <span className="small-icon tone-mint"><Headphones size={21} aria-hidden="true" /></span>
        <h2>Listening practice</h2><p>Hear ten words from across the lessons and pick what each one means, or train your ear on Hangul: hear a letter’s sound and pick the letter.</p>
        <div className="final-meta">
          <button className="button-primary" onClick={() => onStart('listening')} disabled={voiceStatus === 'loading'}>Listen to words <ArrowRight size={17} aria-hidden="true" /></button>
          <button className="button-secondary" onClick={() => onStart('letters')} disabled={voiceStatus !== 'ready'}><span lang="ko">ㄱ ㅏ</span> Hangul sounds <ArrowRight size={17} aria-hidden="true" /></button>
          {voiceStatus === 'unavailable' && <span className="feature-note">No Korean voice on this device: words will be shown instead, and Hangul sounds needs a voice to play.</span>}
        </div>
      </section>
      <section className="practice-feature is-reading">
        <span className="small-icon tone-sky"><ScanText size={21} aria-hidden="true" /></span>
        <h2>Reading practice</h2><p>See a Hangul block you’ve never met, such as <span lang="ko">밥</span> or <span lang="ko">며</span>, and type how to read it. Ten new blocks every time, built from the letters in the Hangul lessons.</p>
        <button className="button-primary" onClick={() => onStart('reading')}>Start reading <ArrowRight size={17} aria-hidden="true" /></button>
      </section>
      <section className="practice-feature is-speaking">
        <span className="small-icon tone-rose"><Mic size={21} aria-hidden="true" /></span>
        <h2>Speaking practice</h2><p>Say five words aloud and your browser checks them. Hear each word first if you like, and try up to three times.</p>
        <div className="final-meta">
          <button className="button-primary" onClick={() => onStart('speaking')} disabled={!speechInput}>Start speaking <ArrowRight size={17} aria-hidden="true" /></button>
          {!speechInput && <span className="feature-note">Speaking practice needs a browser that recognizes speech, such as Chrome or Edge.</span>}
        </div>
      </section>
      <section className="practice-feature is-sentences">
        <span className="small-icon tone-indigo"><Puzzle size={21} aria-hidden="true" /></span>
        <h2>Sentence building</h2><p>Put scrambled words in order to make a sentence, such as <span lang="ko">저는 밥을 먹어요</span> (I eat rice). Eight sentences a round, from {sentences.length} that use the lessons’ words.</p>
        <button className="button-primary" onClick={() => onStart('sentences')}>Build sentences <ArrowRight size={17} aria-hidden="true" /></button>
      </section>
      <section className="practice-feature is-final">
        <span className="small-icon tone-butter"><GraduationCap size={21} aria-hidden="true" /></span>
        <h2>Final test</h2><p>{finalTest.length} questions across every lesson: multiple choice, true or false, and typed answers. Score 80% or more for a gold star.</p>
        <div className="final-meta">
          <button className="button-primary" onClick={() => onStart('final')}>Take the test <ArrowRight size={17} aria-hidden="true" /></button>
          {progress.bestFinalPercent > 0 && <span className="count-pill"><Trophy size={14} aria-hidden="true" />Best score: {progress.bestFinalPercent}%</span>}
        </div>
      </section>
      <section className="path-section" aria-labelledby="flashcards-title">
        <div className="section-heading"><div><h2 id="flashcards-title">Flashcards</h2><p>Flip through a lesson’s words, and listen to each one.</p></div></div>
        <ul className="flashcard-decks">
          {lessons.map((lesson) => <li key={lesson.id}><button className="deck-button" onClick={() => onFlashcards(lesson.id)}>
            <span className={`lesson-glyph tone-${lesson.tone}`} aria-hidden="true">{lesson.glyph}</span>
            <span><strong>{lesson.title}</strong><span>{lesson.words.length} cards</span></span>
          </button></li>)}
        </ul>
      </section>
      <section className="path-section" aria-labelledby="topic-title">
        <div className="section-heading"><div><h2 id="topic-title">Practice by topic</h2><p>Three questions per lesson, with feedback as you go.</p></div></div>
        <ol className="lesson-list">
          {lessons.map((lesson) => <li key={lesson.id}><button className="lesson-row" onClick={() => onStart(lesson.id)}>
            <span className={`lesson-glyph tone-${lesson.tone}`} aria-hidden="true">{lesson.glyph}</span>
            <span className="lesson-copy"><strong>{lesson.title}</strong><span className="lesson-summary">{lesson.summary}</span></span>
            <span className="row-action"><Play size={16} aria-hidden="true" /></span>
          </button></li>)}
        </ol>
      </section>
    </div>
    <aside className="study-rail"><section className="side-card recent-card">
      <div className="side-card-title"><span className="small-icon tone-violet"><Clock3 size={19} aria-hidden="true" /></span><div><h2>Recent practice</h2><p>Your latest quiz results</p></div></div>
      {progress.attempts.length ? <ul>{progress.attempts.map(({ quizId, score, total }, index) => <li key={`${quizId}-${index}`}><span>{quizTitles[quizId] ?? quizId}</span><strong>{score}/{total}</strong></li>)}</ul> : <p className="recent-empty">Finish a quiz to see your score here.</p>}
    </section></aside>
  </div>
}
