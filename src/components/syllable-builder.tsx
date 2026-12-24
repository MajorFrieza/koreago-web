import { Blocks, Volume2 } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { basicConsonants, basicFinals, basicVowels, buildSyllable, finalSound, sitsRight } from '@/lib/hangul'
import { speakKorean, stopSpeaking, useKoreanVoice } from '@/lib/speech'

type Letters = [letter: string, reading: string][]

/**
 * Pick a consonant, a vowel and an optional final consonant and see them join into one
 * syllable block (ㅎ + ㅏ + ㄴ = 한), with where each letter sits, the romanization, and the sound.
 */
export function SyllableBuilder({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const [consonant, setConsonant] = useState('ㄱ')
  const [vowel, setVowel] = useState('ㅏ')
  const [final, setFinal] = useState('')
  const [playing, setPlaying] = useState(false)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const { block, reading } = buildSyllable(consonant, vowel, final)
  const right = sitsRight(vowel)
  const Heading = `h${headingLevel}` as const
  const titleId = useId()

  useEffect(() => stopSpeaking, [])

  function play(text: string) {
    if (!voice) return
    setPlaying(true)
    speakKorean(text, voice, () => setPlaying(false))
  }

  // Hear each new block as soon as it's built.
  function pick(next: { consonant?: string; vowel?: string; final?: string }) {
    const letters = { consonant, vowel, final, ...next }
    setConsonant(letters.consonant)
    setVowel(letters.vowel)
    setFinal(letters.final)
    play(buildSyllable(letters.consonant, letters.vowel, letters.final).block)
  }

  return <section className="syllable-builder" aria-labelledby={titleId}>
    <div className="section-heading">
      <div><Heading id={titleId}><Blocks size={20} aria-hidden="true" /> Build a syllable</Heading>
        <p>Pick a consonant and a vowel to see them join into one block. Add a final consonant to close the syllable.</p></div>
    </div>
    <div className="builder-result" aria-live="polite">
      <div className={`block-diagram${right ? ' is-right' : ' is-below'}${final ? ' has-final' : ''}`} aria-hidden="true">
        <span className="block-consonant" lang="ko">{consonant}</span><span className="block-vowel" lang="ko">{vowel}</span>
        {final && <span className="block-final" lang="ko">{final}</span>}
      </div>
      <span className="builder-equals" aria-hidden="true">=</span>
      <div className="builder-block">
        <strong lang="ko">{block}</strong>
        <span>{reading}</span>
      </div>
      <div className="builder-explain">
        <p><span lang="ko">{consonant}</span> + <span lang="ko">{vowel}</span>{final && <> + <span lang="ko">{final}</span></>} = <strong lang="ko">{block}</strong> ({reading})</p>
        <p>{right ? `${vowel} is a tall vowel, so it sits to the right of ${consonant}.` : `${vowel} is a wide vowel, so it sits below ${consonant}.`}
          {consonant === 'ㅇ' && (final ? ' ㅇ is silent at the start, so it adds no sound.' : ` ㅇ is silent at the start, so ${block} is said just “${reading}”.`)}
          {final && ` ${final} is the final consonant (받침), so it goes at the bottom${finalNote(final)}.`}</p>
        {voiceStatus === 'ready' && <button type="button" className={`listen-button${playing ? ' is-speaking' : ''}`} onClick={() => play(block)}>
          <Volume2 size={20} aria-hidden="true" />{playing ? 'Playing…' : `Listen to ${block}`}</button>}
      </div>
    </div>
    <LetterPicker label="Consonant" letters={basicConsonants} selected={consonant} onPick={(letter) => pick({ consonant: letter })} />
    <LetterPicker label="Vowel" letters={basicVowels} selected={vowel} onPick={(letter) => pick({ vowel: letter })} />
    <LetterPicker label="Final consonant" optional letters={basicFinals} selected={final} onPick={(letter) => pick({ final: letter })} />
  </section>
}

/** How a final consonant sounds, pointing out when it differs from the same letter at the start. */
function finalNote(letter: string) {
  const sound = finalSound(letter)
  const start = basicConsonants.find(([entry]) => entry === letter)?.[1]
  if (letter === 'ㅇ') return ', where it says “ng”'
  return sound === start ? ` and says “${sound}”` : `, where it says “${sound}”, not “${start}”`
}

function LetterPicker({ label, letters, selected, onPick, optional = false }: {
  label: string; letters: Letters; selected: string; onPick: (letter: string) => void; optional?: boolean
}) {
  // The final row repeats the consonants, so its buttons say "final" to keep their names distinct.
  const name = (letter: string, reading: string) => `${optional ? 'final ' : ''}${letter}, ${reading || 'silent'}`
  return <div className="letter-picker" role="group" aria-label={label}>
    <span className="picker-label">{label}{optional && <span> · optional</span>}</span>
    <div className="picker-letters">
      {optional && <button type="button" aria-pressed={selected === ''} aria-label="No final consonant"
        className={`picker-letter is-none${selected === '' ? ' is-selected' : ''}`} onClick={() => onPick('')}>
        <strong>–</strong><span>none</span>
      </button>}
      {letters.map(([letter, reading]) => <button key={letter} type="button" aria-pressed={letter === selected}
        aria-label={name(letter, reading)} className={`picker-letter${letter === selected ? ' is-selected' : ''}`} onClick={() => onPick(letter)}>
        <strong lang="ko">{letter}</strong><span>{reading || 'silent'}</span>
      </button>)}
    </div>
  </div>
}
