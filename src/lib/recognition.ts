/*
 * Speech recognition (the Web Speech API) for speaking practice. Chrome, Edge and Android support it;
 * the browser turns the audio into text with its own speech service. Firefox and most of Safari don't.
 */

type RecognitionAlternative = { transcript: string }
type RecognitionEvent = { results: ArrayLike<ArrayLike<RecognitionAlternative>> }
type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}
type RecognitionClass = new () => Recognition

function getRecognition(): RecognitionClass | undefined {
  if (typeof window === 'undefined') return undefined
  const speechWindow = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass }
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition
}

export const canRecognizeSpeech = () => getRecognition() !== undefined

// Ignore spaces and punctuation, which recognizers add or leave out freely.
const normalize = (text: string) => text.normalize('NFC').replace(/[\s.,!?~·'"“”‘’-]/g, '')

/** True if any of the recognizer's guesses is the word, or contains it (a longer phrase around it still counts). */
export function saidRight(word: string, heard: string[]) {
  const target = normalize(word)
  return heard.some((guess) => normalize(guess).includes(target))
}

/**
 * Listens for one Korean phrase. `onHeard` gets the recognizer's guesses, best first.
 * `onError` gets the API's error code, such as "not-allowed" (no microphone permission) or "no-speech".
 * Returns a function that stops listening.
 */
export function listenOnce({ onHeard, onError, onEnd }: { onHeard: (heard: string[]) => void; onError: (code: string) => void; onEnd: () => void }) {
  const RecognitionClass = getRecognition()
  if (!RecognitionClass) {
    onError('not-supported')
    onEnd()
    return () => {}
  }
  const recognition = new RecognitionClass()
  recognition.lang = 'ko-KR'
  recognition.interimResults = false
  recognition.continuous = false
  recognition.maxAlternatives = 5
  recognition.onresult = (event) => onHeard(Array.from(event.results[0] ?? [], (alternative) => alternative.transcript))
  recognition.onerror = (event) => onError(event.error)
  recognition.onend = onEnd
  try {
    recognition.start()
  } catch {
    onError('start-failed')
    onEnd()
  }
  return () => recognition.abort()
}
