import { ArrowLeft, ArrowRight, Layers, RotateCcw, Shuffle, Target, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { shuffle, type Lesson } from '@/lib/curriculum'
import { speakKorean, stopSpeaking, useKoreanVoice } from '@/lib/speech'

/** Flip through a lesson's words: Korean on the front, reading and meaning on the back. */
export function Flashcards({ lesson, onExit, onPractice }: { lesson: Lesson; onExit: () => void; onPractice: () => void }) {
  const [order, setOrder] = useState(() => lesson.words.map((_, index) => index))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [finished, setFinished] = useState(false)
  const [playing, setPlaying] = useState(false)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const heading = useRef<HTMLHeadingElement>(null)
  const [korean, reading, meaning] = lesson.words[order[index]]
  const total = lesson.words.length

  useEffect(() => stopSpeaking, [])
  useEffect(() => { if (finished) heading.current?.focus() }, [finished])

  function go(next: number) {
    stopSpeaking()
    setPlaying(false)
    setFlipped(false)
    if (next >= total) setFinished(true)
    else setIndex(Math.max(0, next))
  }

  function restart(shuffled: boolean) {
    setOrder(shuffled ? shuffle(order) : lesson.words.map((_, i) => i))
    setIndex(0)
    setFlipped(false)
    setFinished(false)
  }

  function listen() {
    if (!voice) return
    setPlaying(true)
    speakKorean(korean, voice, () => setPlaying(false))
  }

  // Arrow keys move between cards; Space and Enter flip the focused card.
  useEffect(() => {
    if (finished) return
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return
      if (event.key === 'ArrowRight') go(index + 1)
      if (event.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return <div className="quiz-shell">
    <button className="text-link quiz-back" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /> Back to practice</button>
    {finished ? <section className="quiz-card quiz-result">
      <span className={`badge-coin tone-${lesson.tone}`}><Layers size={27} aria-hidden="true" /></span>
      <span className="eyebrow">FLASHCARDS COMPLETE</span>
      <h1 ref={heading} tabIndex={-1}>You went through all {total} cards.</h1>
      <p>Go again in a new order, or check what you remember with a quiz.</p>
      <div className="result-actions">
        <button className="button-primary" onClick={() => restart(true)}><Shuffle size={16} aria-hidden="true" /> Shuffle and go again</button>
        <button className="button-secondary" onClick={onPractice}><Target size={16} aria-hidden="true" /> Take the {lesson.title} quiz</button>
      </div>
    </section> : <section className="quiz-card flashcards" aria-label={`${lesson.title} flashcards`}>
      <span className="eyebrow"><Layers size={16} aria-hidden="true" /> {lesson.title} · flashcards</span>
      <div className="quiz-steps"><span>CARD {index + 1} OF {total}</span><progress aria-label="Flashcard progress" value={index + 1} max={total} /></div>

      <button type="button" className={`flashcard${flipped ? ' is-flipped' : ''}`} onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? `${korean}: ${reading}, ${meaning}. Select to show the word again.` : `${korean}. Select to show the meaning.`}>
        <span className="flashcard-inner" aria-hidden="true">
          <span className="flashcard-face flashcard-front"><strong lang="ko">{korean}</strong><small>Tap to see the meaning</small></span>
          <span className="flashcard-face flashcard-back"><strong lang="ko">{korean}</strong><em>{reading}</em><span>{meaning}</span></span>
        </span>
      </button>

      <div className="flashcard-controls">
        <button className="button-secondary" onClick={() => go(index - 1)} disabled={index === 0}><ArrowLeft size={16} aria-hidden="true" /> Previous</button>
        {voiceStatus === 'ready' && <button className={`speak-button is-large${playing ? ' is-speaking' : ''}`} onClick={listen} aria-label={`Listen to ${korean}`}><Volume2 size={20} aria-hidden="true" /></button>}
        <button className="button-primary" onClick={() => go(index + 1)}>{index === total - 1 ? 'Finish' : 'Next'} <ArrowRight size={16} aria-hidden="true" /></button>
      </div>
      <div className="flashcard-footer">
        <button className="text-link" onClick={() => restart(true)}><Shuffle size={15} aria-hidden="true" /> Shuffle</button>
        {index > 0 && <button className="text-link" onClick={() => restart(false)}><RotateCcw size={15} aria-hidden="true" /> Start over</button>}
        <span className="flashcard-hint">Tip: use ← and → to move between cards.</span>
      </div>
    </section>}
  </div>
}
