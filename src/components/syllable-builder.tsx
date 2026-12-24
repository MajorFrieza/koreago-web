import { Blocks, Volume2 } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { basicConsonants, basicVowels, buildSyllable, sitsRight } from '@/lib/hangul'
import { speakKorean, stopSpeaking, useKoreanVoice } from '@/lib/speech'

/**
 * Pick a consonant and a vowel and see them join into one syllable block (ㄱ + ㅏ = 가),
 * with where the vowel sits, the romanization, and the sound.
 */
export function SyllableBuilder({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const [consonant, setConsonant] = useState('ㄱ')
  const [vowel, setVowel] = useState('ㅏ')
  const [playing, setPlaying] = useState(false)
  const { voice, status: voiceStatus } = useKoreanVoice()
  const { block, reading } = buildSyllable(consonant, vowel)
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
  function pick(nextConsonant: string, nextVowel: string) {
    setConsonant(nextConsonant)
    setVowel(nextVowel)
    play(buildSyllable(nextConsonant, nextVowel).block)
  }

  return <section className="syllable-builder" aria-labelledby={titleId}>
    <div className="section-heading">
      <div><Heading id={titleId}><Blocks size={20} aria-hidden="true" /> Build a syllable</Heading>
        <p>Pick a consonant and a vowel to see them join into one block.</p></div>
    </div>
    <div className="builder-result" aria-live="polite">
      <div className={`block-diagram${right ? ' is-right' : ' is-below'}`} aria-hidden="true">
        <span className="block-consonant" lang="ko">{consonant}</span><span className="block-vowel" lang="ko">{vowel}</span>
      </div>
      <span className="builder-equals" aria-hidden="true">=</span>
      <div className="builder-block">
        <strong lang="ko">{block}</strong>
        <span>{reading}</span>
      </div>
      <div className="builder-explain">
        <p><span lang="ko">{consonant}</span> + <span lang="ko">{vowel}</span> = <strong lang="ko">{block}</strong> ({reading})</p>
        <p>{right ? `${vowel} is a tall vowel, so it sits to the right of ${consonant}.` : `${vowel} is a wide vowel, so it sits below ${consonant}.`}
          {consonant === 'ㅇ' && ` ㅇ is silent at the start, so ${block} is said just “${reading}”.`}</p>
        {voiceStatus === 'ready' && <button type="button" className={`listen-button${playing ? ' is-speaking' : ''}`} onClick={() => play(block)}>
          <Volume2 size={20} aria-hidden="true" />{playing ? 'Playing…' : `Listen to ${block}`}</button>}
      </div>
    </div>
    <LetterPicker label="Consonant" letters={basicConsonants} selected={consonant} onPick={(letter) => pick(letter, vowel)} />
    <LetterPicker label="Vowel" letters={basicVowels} selected={vowel} onPick={(letter) => pick(consonant, letter)} />
  </section>
}

function LetterPicker({ label, letters, selected, onPick }: {
  label: string; letters: [letter: string, reading: string][]; selected: string; onPick: (letter: string) => void
}) {
  return <div className="letter-picker" role="group" aria-label={label}>
    <span className="picker-label">{label}</span>
    <div className="picker-letters">
      {letters.map(([letter, reading]) => <button key={letter} type="button" aria-pressed={letter === selected}
        aria-label={`${letter}, ${reading || 'silent'}`} className={`picker-letter${letter === selected ? ' is-selected' : ''}`} onClick={() => onPick(letter)}>
        <strong lang="ko">{letter}</strong><span>{reading || 'silent'}</span>
      </button>)}
    </div>
  </div>
}
