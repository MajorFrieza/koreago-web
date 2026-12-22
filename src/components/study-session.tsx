import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, CircleX, Lightbulb, Target, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { getQuestions, isCorrect, lessons, type Lesson } from '@/lib/curriculum'
import { completeLesson, recordQuiz } from '@/lib/progress.functions'
import type { Progress } from '@/lib/progress'

export function LessonDialog({ lesson, completed, onClose, onRestoreFocus, onSave, onPractice }: {
  lesson: Lesson; completed: boolean; onClose: () => void; onRestoreFocus: () => void; onSave: (next: Progress) => void; onPractice: () => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  async function finish() {
    setPending(true)
    setError(false)
    try {
      onSave(await completeLesson({ data: lesson.id }))
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }

  return <Dialog.Root open onOpenChange={(open) => { if (!open && !pending) onClose() }}>
    <Dialog.Portal>
      <Dialog.Overlay className="lesson-overlay" />
      <Dialog.Content className="lesson-dialog" onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus() }}
        onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus() }}>
        <div className="dialog-header">
          <span className={`lesson-glyph tone-${lesson.tone}`} aria-hidden="true">{lesson.glyph}</span>
          <div><div className="eyebrow">LESSON {String(lessons.indexOf(lesson) + 1).padStart(2, '0')} · {lesson.minutes} MIN</div>
            <Dialog.Title ref={heading} tabIndex={-1}>{lesson.title}</Dialog.Title><Dialog.Description>{lesson.summary}</Dialog.Description></div>
          <Dialog.Close className="icon-button dialog-close" aria-label="Close lesson" disabled={pending}><X size={20} aria-hidden="true" /></Dialog.Close>
        </div>
        <div className="dialog-body">
          <div className="tip-box"><Lightbulb size={20} aria-hidden="true" /><div><strong>Good to know</strong><p>{lesson.tip}</p></div></div>
          <h3 className="word-heading"><BookOpen size={18} aria-hidden="true" /> Key words & examples</h3>
          <ul className="vocab-list">{lesson.words.map(([korean, reading, meaning]) => <li key={korean}>
            <div><strong lang="ko">{korean}</strong><span>{reading}</span></div><span>{meaning}</span>
          </li>)}</ul>
        </div>
        <div className="dialog-footer">
          {error && <p className="form-error" role="alert">Your lesson wasn’t saved. Try marking it complete again.</p>}
          <div className="dialog-actions">
            <button className="button-secondary" onClick={onPractice} disabled={pending}>Practice this lesson <ArrowRight size={16} aria-hidden="true" /></button>
            {completed ? <span className="completed-label" role="status"><CircleCheck size={18} aria-hidden="true" /> Lesson complete</span> : <button className="button-primary" onClick={() => void finish()} disabled={pending}><Check size={17} aria-hidden="true" /> {pending ? 'Saving…' : 'Mark complete'}</button>}
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

export function Quiz({ id, attemptId, onExit, onSave }: { id: string; attemptId: string; onExit: () => void; onSave: (next: Progress) => void }) {
  const questions = getQuestions(id)
  const title = id === 'review' ? 'Mixed review' : lessons.find((lesson) => lesson.id === id)?.title
  const [answers, setAnswers] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const question = questions[step]
  const answer = answers[step]
  const checked = answer !== undefined
  const correct = checked && isCorrect(question, answer)
  const score = questions.filter((entry, index) => answers[index] !== undefined && isCorrect(entry, answers[index])).length

  useEffect(() => {
    heading.current?.focus()
  }, [step, saved])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!checked) {
      if (input.trim()) setAnswers([...answers, input.trim()])
      return
    }
    if (step < questions.length - 1) {
      setInput('')
      setStep(step + 1)
      return
    }
    setPending(true)
    setError(false)
    try {
      onSave(await recordQuiz({ data: { quizId: id, attemptId, answers } }))
      setSaved(true)
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }

  return <div className="quiz-shell">
    <button className="text-link quiz-back" onClick={onExit} disabled={pending}><ArrowLeft size={17} aria-hidden="true" /> Back to practice</button>
    {saved ? <section className="quiz-card quiz-result">
      <span className="badge-coin tone-butter"><Trophy size={29} aria-hidden="true" /></span>
      <span className="eyebrow">QUIZ COMPLETE</span><h1 ref={heading} tabIndex={-1}>{score} of {questions.length} correct</h1>
      <p>{score === questions.length ? 'Perfect score. Nicely done!' : 'Every answer is a chance to learn. Keep practicing!'}</p>
      <strong className="count-pill">+{score * 5} XP earned</strong>
      <button className="button-primary" onClick={onExit}>Back to practice <ArrowRight size={17} aria-hidden="true" /></button>
    </section> : <section className="quiz-card">
      <span className="eyebrow"><Target size={16} aria-hidden="true" /> {title}</span>
      <div className="quiz-steps"><span>QUESTION {step + 1} OF {questions.length}</span><progress aria-label="Quiz progress" value={step + (checked ? 1 : 0)} max={questions.length} /></div>
      <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
      <form onSubmit={(event) => void submit(event)}>
        {'choices' in question ? <fieldset className="quiz-choices" disabled={checked}>
          <legend className="sr-only">Choose an answer</legend>
          {question.choices.map((choice, index) => <label key={choice} className={`quiz-choice${input === choice ? ' is-selected' : ''}${checked && choice === question.correct ? ' is-correct' : ''}${checked && input === choice && !correct ? ' is-incorrect' : ''}`}>
            <input type="radio" name="answer" className="sr-only" checked={input === choice} onChange={() => setInput(choice)} />
            <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>{choice}
          </label>)}
        </fieldset> : <div className="written-answer"><label htmlFor="written-answer">Your answer</label><input id="written-answer" value={input} maxLength={150} readOnly={checked} autoComplete="off" onChange={(event) => setInput(event.target.value)} /></div>}
        <div aria-live="polite">{checked && <div className={`quiz-feedback${correct ? ' is-correct' : ' is-incorrect'}`}>
          {correct ? <CircleCheck size={22} aria-hidden="true" /> : <CircleX size={22} aria-hidden="true" />}
          <div><strong>{correct ? 'That’s right!' : `Correct answer: ${question.correct}`}</strong><p>{question.note}</p></div>
        </div>}</div>
        {error && <p className="form-error" role="alert">Your score wasn’t saved. Select “Save results” to try again.</p>}
        <button className="button-primary" type="submit" disabled={pending || !input.trim()}>
          {pending ? 'Saving…' : !checked ? 'Check answer' : step === questions.length - 1 ? 'Save results' : 'Next question'} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
    </section>}
  </div>
}
