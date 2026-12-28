import { ArrowLeft, ArrowRight, CircleCheck, CircleX, Mic, Trophy, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { buildSpeakingRound, type Question } from '@/lib/curriculum'
import { getEncouragement, getFeedback, saveQuiz, type Progress } from '@/lib/progress'
import { listenOnce, saidRight } from '@/lib/recognition'
import { playSound } from '@/lib/sounds'
import { speakKorean, stopSpeaking, useKoreanVoice } from '@/lib/speech'

/** After this many tries at a word, the learner can move on. */
const maxTries = 3

const errorMessages: Record<string, string> = {
  'not-allowed': 'KoreaGo can’t use your microphone. Allow microphone access for this site in your browser’s settings, then try again.',
  'service-not-allowed': 'KoreaGo can’t use your microphone. Allow microphone access for this site in your browser’s settings, then try again.',
  'audio-capture': 'No microphone was found. Connect one, then try again.',
  'no-speech': 'We didn’t hear anything. Try again, a little closer to the microphone.',
  network: 'Speech recognition needs an internet connection. Check yours, then try again.',
  'not-supported': 'This browser can’t recognize speech. Try Chrome or Edge.',
}

type Status = { kind: 'ready' } | { kind: 'listening' } | { kind: 'heard'; heard: string; right: boolean } | { kind: 'error'; message: string }

/**
 * Speaking practice: say five words aloud and the browser's speech recognition checks them.
 * Each word can be heard first, and tried up to three times.
 */
export function SpeakingPractice({ onExit, onSave }: { onExit: () => void; onSave: (next: Progress) => void }) {
  const [words] = useState(() => buildSpeakingRound())
  const [step, setStep] = useState(0)
  const [results, setResults] = useState<{ right: boolean; heard: string }[]>([])
  const [tries, setTries] = useState(0)
  const [status, setStatus] = useState<Status>({ kind: 'ready' })
  const [playing, setPlaying] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const stop = useRef<() => void>(() => {})
  const heading = useRef<HTMLHeadingElement>(null)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const [korean, reading, meaning] = words[step]
  const done = status.kind === 'heard' && (status.right || tries >= maxTries)
  const score = results.filter(({ right }) => right).length

  useEffect(() => { heading.current?.focus() }, [step, saved])
  useEffect(() => () => { stop.current(); stopSpeaking() }, [])

  function hear() {
    if (!voice) return
    setPlaying(true)
    speakKorean(korean, voice, () => setPlaying(false))
  }

  function listen() {
    stopSpeaking() // so the microphone doesn't pick up the app's own voice
    setPlaying(false)
    setStatus({ kind: 'listening' })
    let heard: string[] | null = null
    let failed = false
    stop.current = listenOnce({
      onHeard: (guesses) => { heard = guesses },
      onError: (code) => {
        failed = true
        setStatus({ kind: 'error', message: errorMessages[code] ?? 'Something went wrong with speech recognition. Try again.' })
      },
      onEnd: () => {
        if (failed) return
        if (!heard?.length) {
          setStatus({ kind: 'error', message: errorMessages['no-speech'] })
          return
        }
        const right = saidRight(korean, heard)
        setTries((count) => count + 1)
        playSound(right ? 'right' : 'wrong')
        setStatus({ kind: 'heard', heard: (right ? heard.find((guess) => saidRight(korean, [guess])) : heard[0]) ?? heard[0], right })
      },
    })
  }

  function next() {
    const result = { right: status.kind === 'heard' && status.right, heard: status.kind === 'heard' ? status.heard : '' }
    const all = [...results, result]
    setResults(all)
    if (step < words.length - 1) {
      setStep(step + 1)
      setTries(0)
      setStatus({ kind: 'ready' })
      return
    }
    // Saved like a quiz, for XP and the goal, but not added to the mistakes list (that review is typed).
    const questions: Question[] = words.map(([word]) => ({ prompt: `Say ${word}`, accepted: [word], correct: word, note: '' }))
    try {
      onSave(saveQuiz('speaking', all.map(({ right }, index) => (right ? words[index][0] : '')), questions, { trackMistakes: false }))
      setSaved(true)
    } catch {
      setResults(results)
      setSaveError(true)
    }
  }

  const back = <button className="text-link quiz-back" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" /> Back to practice</button>

  if (saved) {
    const feedback = getFeedback(score, words.length)
    return <div className="quiz-shell">{back}
      <section className="quiz-card quiz-result">
        <span className={`badge-coin tone-${feedback.tone}`}><Trophy size={29} aria-hidden="true" /></span>
        <span className="eyebrow">SPEAKING PRACTICE COMPLETE</span><h1 ref={heading} tabIndex={-1}>{score} of {words.length} said right</h1>
        <p><strong>{feedback.message}</strong> {getEncouragement(score, words.length)}</p>
        <div className="result-pills"><strong className="count-pill">{feedback.star} · {Math.round(score * 100 / words.length)}%</strong><strong className="count-pill">+{score * 5} XP earned</strong></div>
        <button className="button-primary" onClick={onExit}>Back to practice <ArrowRight size={17} aria-hidden="true" /></button>
      </section>
    </div>
  }

  return <div className="quiz-shell">{back}
    <section className="quiz-card speaking-card">
      <span className="eyebrow"><Mic size={16} aria-hidden="true" /> Speaking practice</span>
      <div className="quiz-steps"><span>WORD {step + 1} OF {words.length}</span><progress aria-label="Speaking progress" value={step + (done ? 1 : 0)} max={words.length} /></div>
      <h1 ref={heading} tabIndex={-1}>Say this word</h1>
      <p className="reading-block" lang="ko">{korean}</p>
      <p className="speaking-meaning"><strong>{reading}</strong> · {meaning}</p>
      <div className="speaking-actions">
        {!done && <button type="button" className={`mic-button${status.kind === 'listening' ? ' is-listening' : ''}`} onClick={listen} disabled={status.kind === 'listening'}>
          <Mic size={20} aria-hidden="true" />{status.kind === 'listening' ? 'Listening… speak now' : tries ? 'Try again' : 'Say it'}
        </button>}
        {voiceStatus === 'ready' && <button type="button" className={`listen-button is-compact${playing ? ' is-speaking' : ''}`} onClick={hear} disabled={status.kind === 'listening'}>
          <Volume2 size={17} aria-hidden="true" />{playing ? 'Playing…' : 'Hear it first'}</button>}
      </div>
      <div aria-live="polite">
        {status.kind === 'heard' && <div className={`quiz-feedback${status.right ? ' is-correct' : ' is-incorrect'}`}>
          {status.right ? <CircleCheck size={22} aria-hidden="true" /> : <CircleX size={22} aria-hidden="true" />}
          <div><strong>{status.right ? 'That’s right!' : tries >= maxTries ? 'Not quite. Let’s move on.' : 'Not quite. Try again.'}</strong>
            <p>We heard “<span lang="ko">{status.heard}</span>”.{!status.right && ` Listen to how ${korean} sounds, then say it slowly.`}</p></div>
        </div>}
        {status.kind === 'error' && <p className="form-error" role="alert">{status.message}</p>}
      </div>
      {saveError && <p className="form-error" role="alert">Your browser didn’t let KoreaGo save your score. Check that site storage isn’t blocked, then try again.</p>}
      <div className="speaking-footer">
        {(done || tries > 0 || status.kind === 'error') && <button className="button-primary" onClick={next} disabled={status.kind === 'listening'}>
          {step === words.length - 1 ? 'Save results' : done ? 'Next word' : 'Skip this word'} <ArrowRight size={17} aria-hidden="true" /></button>}
      </div>
      <p className="speaking-privacy">Your browser turns your voice into text with its own speech service (in Chrome, Google’s). KoreaGo doesn’t record or keep any audio.</p>
    </section>
  </div>
}
