import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, CircleX, Image as ImageIcon, Lightbulb, Target, Trophy, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { buildLetterQuiz, buildListeningQuiz, buildReadingQuiz, buildSentenceQuiz, getQuestions, isCorrect, lessons, quizTitles, type Lesson, type OrderQuestion, type Question } from '@/lib/curriculum'
import { buildMistakesQuiz, buildSpacedQuiz, clearAfterText, getEncouragement, getFeedback, saveLesson, saveQuiz, type Progress } from '@/lib/progress'
import { playSound } from '@/lib/sounds'
import { speakKorean, spokenForm, stopSpeaking, useKoreanVoice } from '@/lib/speech'
import { SyllableBuilder } from './syllable-builder'

export function LessonDialog({ lesson, completed, onClose, onRestoreFocus, onSave, onPractice }: {
  lesson: Lesson; completed: boolean; onClose: () => void; onRestoreFocus: () => void; onSave: (next: Progress) => void; onPractice: () => void
}) {
  const [error, setError] = useState(false)
  const [speaking, setSpeaking] = useState<string | null>(null)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const heading = useRef<HTMLHeadingElement>(null)
  const image = lesson.image && `${import.meta.env.BASE_URL}${lesson.image}`
  // Lessons that teach single letters, such as ㄱ and ㅏ, rather than words.
  const teachesLetters = lesson.words.some(([korean]) => spokenForm(korean) !== korean)

  // Stop any pronunciation that is still playing when the lesson closes.
  useEffect(() => stopSpeaking, [])

  function listen(korean: string) {
    if (!voice) return
    setSpeaking(korean)
    speakKorean(korean, voice, () => setSpeaking((current) => (current === korean ? null : current)))
  }

  function finish() {
    setError(false)
    try {
      onSave(saveLesson(lesson.id))
    } catch {
      setError(true)
    }
  }

  return <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
    <Dialog.Portal>
      <Dialog.Overlay className="lesson-overlay" />
      <Dialog.Content className="lesson-dialog" onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus() }}
        onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus() }}>
        <div className="dialog-header">
          <span className={`lesson-glyph tone-${lesson.tone}`} aria-hidden="true">{lesson.glyph}</span>
          <div><div className="eyebrow">LESSON {String(lessons.indexOf(lesson) + 1).padStart(2, '0')} · {lesson.minutes} MIN</div>
            <Dialog.Title ref={heading} tabIndex={-1}>{lesson.title}</Dialog.Title><Dialog.Description>{lesson.summary}</Dialog.Description></div>
          <Dialog.Close className="icon-button dialog-close" aria-label="Close lesson"><X size={20} aria-hidden="true" /></Dialog.Close>
        </div>
        <div className="dialog-body">
          <div className="tip-box"><Lightbulb size={20} aria-hidden="true" /><div><strong>Good to know</strong><p>{lesson.tip}</p></div></div>
          <h3 className="word-heading"><BookOpen size={18} aria-hidden="true" /> Key words & examples</h3>
          {voiceStatus === 'unavailable' && <p className="audio-note"><VolumeX size={16} aria-hidden="true" /> Audio needs a Korean voice on your device. Try Chrome or Edge, or add Korean speech in your system’s language settings.</p>}
          {voiceStatus === 'ready' && teachesLetters && <p className="audio-note"><Volume2 size={16} aria-hidden="true" /> Single letters play with a vowel so you can hear their sound: ㄱ sounds like 가 (ga), and ㅏ like 아 (a).</p>}
          <ul className="vocab-list">{lesson.words.map(([korean, reading, meaning]) => <li key={korean}>
            <div className="vocab-word">
              {voiceStatus === 'ready' && <button type="button" className={`speak-button${speaking === korean ? ' is-speaking' : ''}`}
                onClick={() => listen(korean)} aria-label={spokenForm(korean) === korean ? `Listen to ${korean}` : `Listen to ${korean}, said as ${spokenForm(korean)}`}><Volume2 size={17} aria-hidden="true" /></button>}
              <div><strong lang="ko">{korean}</strong><span>{reading}</span></div>
            </div>
            <span>{meaning}</span>
          </li>)}</ul>
          {lesson.builder && <SyllableBuilder headingLevel={3} />}
          {image && <>
            <h3 className="word-heading"><ImageIcon size={18} aria-hidden="true" /> Lesson card</h3>
            <a className="lesson-card" href={image} target="_blank" rel="noreferrer">
              <img src={image} alt={`Illustrated ${lesson.title} lesson card showing the key words`} width={720} height={1080} loading="lazy" decoding="async" />
              <span>Open full size</span>
            </a>
          </>}
        </div>
        <div className="dialog-footer">
          {error && <p className="form-error" role="alert">Your browser didn’t let KoreaGo save. Check that site storage isn’t blocked, then try again.</p>}
          <div className="dialog-actions">
            <button className="button-secondary" onClick={onPractice}>Practice this lesson <ArrowRight size={16} aria-hidden="true" /></button>
            {completed ? <span className="completed-label" role="status"><CircleCheck size={18} aria-hidden="true" /> Lesson complete</span> : <button className="button-primary" onClick={finish}><Check size={17} aria-hidden="true" /> Mark complete</button>}
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

/** Builds a quiz's questions. Practice rounds, such as listening, are drawn fresh each time; lesson quizzes and the final test are fixed. */
function buildQuiz(id: string) {
  if (id === 'sentences') return buildSentenceQuiz()
  if (id === 'spaced') return buildSpacedQuiz()
  if (id === 'listening') return buildListeningQuiz()
  if (id === 'letters') return buildLetterQuiz()
  if (id === 'mistakes') return buildMistakesQuiz()
  if (id === 'reading') return buildReadingQuiz()
  return getQuestions(id)
}

type QuizProps = { id: string; attemptId: string; onExit: () => void; onSave: (next: Progress) => void }

export function Quiz(props: QuizProps) {
  const [questions] = useState(() => buildQuiz(props.id))
  if (questions.length) return <QuizRound {...props} questions={questions} />
  // Only the mistakes and spaced review rounds can be empty, for example after finishing them in another tab.
  return <div className="quiz-shell">
    <button className="text-link quiz-back" onClick={props.onExit}><ArrowLeft size={17} aria-hidden="true" /> Back to practice</button>
    <section className="quiz-card quiz-result">
      <span className="badge-coin tone-mint"><CircleCheck size={29} aria-hidden="true" /></span>
      <h1>Nothing to review</h1><p>{props.id === 'spaced' ? 'No words are due right now. Come back when they are.' : 'You’ve cleared every mistake. Questions you miss in any quiz will show up here.'}</p>
      <button className="button-primary" onClick={props.onExit}>Back to practice <ArrowRight size={17} aria-hidden="true" /></button>
    </section>
  </div>
}

function QuizRound({ id, questions, onExit, onSave }: QuizProps & { questions: Question[] }) {
  const title = quizTitles[id]
  const [left, setLeft] = useState(0)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const [playing, setPlaying] = useState(false)
  const [answers, setAnswers] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [input, setInput] = useState('')
  const [picked, setPicked] = useState<number[]>([])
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

  // Play each listening question as soon as it appears.
  useEffect(() => {
    const audio = 'audio' in questions[step] ? questions[step].audio : undefined
    if (!audio || !voice) return
    let ended = false
    speakKorean(audio, voice, () => { ended = true; setPlaying(false) })
    const started = setTimeout(() => { if (!ended) setPlaying(true) }, 0)
    return () => { clearTimeout(started); stopSpeaking() }
  }, [questions, step, voice])

  function play(text: string) {
    if (!voice) return
    setPlaying(true)
    speakKorean(text, voice, () => setPlaying(false))
  }

  const audio = !saved && 'audio' in question ? question.audio : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!checked) {
      const given = input.trim()
      if (!given) return
      setAnswers([...answers, given])
      playSound(isCorrect(question, given) ? 'right' : 'wrong')
      return
    }
    if (step < questions.length - 1) {
      setInput('')
      setPicked([])
      setStep(step + 1)
      return
    }
    setError(false)
    try {
      const next = saveQuiz(id, answers, questions)
      setLeft(next.mistakes)
      onSave(next)
      setSaved(true)
    } catch {
      setError(true)
    }
  }

  const feedback = getFeedback(score, questions.length)

  return <div className="quiz-shell">
    <button className="text-link quiz-back" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /> Back to practice</button>
    {saved ? <section className="quiz-card quiz-result">
      <span className={`badge-coin tone-${feedback.tone}`}><Trophy size={29} aria-hidden="true" /></span>
      <span className="eyebrow">{title?.toUpperCase()} COMPLETE</span><h1 ref={heading} tabIndex={-1}>{score} of {questions.length} correct</h1>
      <p><strong>{feedback.message}</strong> {getEncouragement(score, questions.length)}</p>
      <div className="result-pills"><strong className="count-pill">{feedback.star} · {Math.round(score * 100 / questions.length)}%</strong><strong className="count-pill">+{score * 5} XP earned</strong></div>
      {id === 'mistakes' && <p className="mistakes-left">{left ? `${left} ${left === 1 ? 'question' : 'questions'} left to review. Get each one right ${clearAfterText} in a row to clear it.` : 'All clear: you’ve cleared every mistake.'}</p>}
      <button className="button-primary" onClick={onExit}>Back to practice <ArrowRight size={17} aria-hidden="true" /></button>
    </section> : <section className="quiz-card">
      <span className="eyebrow"><Target size={16} aria-hidden="true" /> {title}</span>
      <div className="quiz-steps"><span>QUESTION {step + 1} OF {questions.length}</span><progress aria-label="Quiz progress" value={step + (checked ? 1 : 0)} max={questions.length} /></div>
      <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
      {'show' in question && question.show && <p className="reading-block" lang="ko">{question.show}</p>}
      {audio && (voiceStatus === 'ready'
        ? <button type="button" className={`listen-button${playing ? ' is-speaking' : ''}`} onClick={() => play(audio)}>
          <Volume2 size={22} aria-hidden="true" />{playing ? 'Playing…' : 'Play again'}</button>
        : voiceStatus !== 'unavailable' ? null
          : 'koreanChoices' in question && question.koreanChoices
            ? <p className="audio-note"><VolumeX size={16} aria-hidden="true" />This question needs a Korean voice to play the sound. Try Chrome or Edge.</p>
            : <p className="audio-note"><VolumeX size={16} aria-hidden="true" />No Korean voice on this device, so here’s the word to read instead: <strong lang="ko">{audio}</strong></p>)}
      <form onSubmit={submit}>
        {'tiles' in question ? <SentenceTiles question={question} picked={picked} checked={checked}
          onPick={(next) => { setPicked(next); setInput(next.map((index) => question.tiles[index]).join(' ')) }} />
        : 'choices' in question ? <fieldset className="quiz-choices" disabled={checked}>
          <legend className="sr-only">Choose an answer</legend>
          {question.choices.map((choice, index) => <label key={choice} lang={question.koreanChoices ? 'ko' : undefined} className={`quiz-choice${question.koreanChoices ? ' is-korean' : ''}${input === choice ? ' is-selected' : ''}${checked && choice === question.correct ? ' is-correct' : ''}${checked && input === choice && !correct ? ' is-incorrect' : ''}`}>
            <input type="radio" name="answer" className="sr-only" checked={input === choice} onChange={() => setInput(choice)} />
            <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>{choice}
          </label>)}
        </fieldset> : <div className="written-answer"><label htmlFor="written-answer">Your answer</label><input id="written-answer" value={input} maxLength={150} readOnly={checked} autoComplete="off" onChange={(event) => setInput(event.target.value)} /></div>}
        <div aria-live="polite">{checked && <div className={`quiz-feedback${correct ? ' is-correct' : ' is-incorrect'}`}>
          {correct ? <CircleCheck size={22} aria-hidden="true" /> : <CircleX size={22} aria-hidden="true" />}
          <div><strong>{correct ? 'That’s right!' : `Correct answer: ${question.correct}`}</strong><p>{question.note}</p>
            {'show' in question && question.show && voiceStatus === 'ready' && <button type="button" className={`listen-button is-compact${playing ? ' is-speaking' : ''}`} onClick={() => play(question.show!)}>
              <Volume2 size={17} aria-hidden="true" />{playing ? 'Playing…' : `Listen to ${question.show}`}</button>}</div>
        </div>}</div>
        {error && <p className="form-error" role="alert">Your browser didn’t let KoreaGo save your score. Check that site storage isn’t blocked, then select “Save results” again.</p>}
        <button className="button-primary" type="submit" disabled={!input.trim() || (!checked && 'tiles' in question && picked.length < question.tiles.length)}>
          {!checked ? 'Check answer' : step === questions.length - 1 ? 'Save results' : 'Next question'} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
    </section>}
  </div>
}

/** Sentence building: tap the word tiles in order to build the sentence, and tap a placed word to take it back. */
function SentenceTiles({ question, picked, checked, onPick }: { question: OrderQuestion; picked: number[]; checked: boolean; onPick: (next: number[]) => void }) {
  return <div className="sentence-builder">
    <div className="sentence-line" role="group" aria-label="Your sentence">
      {picked.length
        ? picked.map((tile, position) => <button key={tile} type="button" lang="ko" className="sentence-tile is-placed" disabled={checked}
          aria-label={`${question.tiles[tile]}, word ${position + 1}. Take it back`} onClick={() => onPick(picked.filter((other) => other !== tile))}>{question.tiles[tile]}</button>)
        : <span className="sentence-hint">Tap the words below in order.</span>}
    </div>
    <div className="sentence-bank" role="group" aria-label="Words to use">
      {question.tiles.map((word, tile) => <button key={tile} type="button" lang="ko" className="sentence-tile" disabled={checked || picked.includes(tile)}
        onClick={() => onPick([...picked, tile])}>{word}</button>)}
    </div>
    {picked.length > 0 && !checked && <button type="button" className="text-link sentence-clear" onClick={() => onPick([])}>Start again</button>}
  </div>
}
