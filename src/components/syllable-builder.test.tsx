import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { basicConsonants, basicFinals, basicVowels, buildSyllable, finalSound, sitsRight } from '@/lib/hangul'
import { lessons } from '@/lib/curriculum'
import { fakeVoice, mockSpeech } from '@/test/speech-mock'
import { SyllableBuilder } from './syllable-builder'

afterEach(() => vi.unstubAllGlobals())

describe('building syllables', () => {
  it('joins a consonant and a vowel into one block with its romanization', () => {
    expect(buildSyllable('ㄱ', 'ㅏ')).toEqual({ block: '가', reading: 'ga' })
    expect(buildSyllable('ㅊ', 'ㅗ')).toEqual({ block: '초', reading: 'cho' })
    expect(buildSyllable('ㅎ', 'ㅡ')).toEqual({ block: '흐', reading: 'heu' })
    expect(buildSyllable('ㅇ', 'ㅛ')).toEqual({ block: '요', reading: 'yo' })
  })

  it('covers all 14 basic consonants and 10 basic vowels', () => {
    expect(basicConsonants).toHaveLength(14)
    expect(basicVowels).toHaveLength(10)
    const blocks = basicConsonants.flatMap(([consonant]) => basicVowels.map(([vowel]) => buildSyllable(consonant, vowel).block))
    expect(new Set(blocks).size).toBe(140)
    blocks.forEach((block) => expect(block).toMatch(/^[가-힣]$/))
  })

  it('adds a final consonant at the bottom, with its end sound', () => {
    expect(buildSyllable('ㅎ', 'ㅏ', 'ㄴ')).toEqual({ block: '한', reading: 'han' })
    expect(buildSyllable('ㅂ', 'ㅏ', 'ㅂ')).toEqual({ block: '밥', reading: 'bap' })
    expect(buildSyllable('ㅇ', 'ㅗ', 'ㅅ')).toEqual({ block: '옷', reading: 'ot' })
    expect(buildSyllable('ㄱ', 'ㅏ', 'ㅇ')).toEqual({ block: '강', reading: 'gang' })
    expect(buildSyllable('ㄱ', 'ㅏ', '')).toEqual({ block: '가', reading: 'ga' })
  })

  it('gives the 14 finals only seven end sounds', () => {
    expect(basicFinals.map(([letter]) => letter)).toEqual(basicConsonants.map(([letter]) => letter))
    expect(new Set(basicFinals.map(([, sound]) => sound))).toEqual(new Set(['k', 'n', 't', 'l', 'm', 'p', 'ng']))
    expect(['ㄷ', 'ㅅ', 'ㅈ', 'ㅊ', 'ㅌ', 'ㅎ'].map(finalSound)).toEqual(['t', 't', 't', 't', 't', 't'])
    const blocks = basicConsonants.flatMap(([c]) => basicVowels.flatMap(([v]) => basicFinals.map(([f]) => buildSyllable(c, v, f).block)))
    expect(new Set(blocks).size).toBe(14 * 10 * 14)
  })

  it('appears in the three alphabet lessons', () => {
    expect(lessons.filter((lesson) => lesson.builder).map((lesson) => lesson.id)).toEqual(['hangul', 'hangul-plus', 'batchim'])
  })

  it('knows which vowels sit to the right and which sit below', () => {
    expect(['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅣ'].every(sitsRight)).toBe(true)
    expect(['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'].some(sitsRight)).toBe(false)
  })
})

describe('syllable builder', () => {
  it('builds and plays the block for the letters picked', async () => {
    const spoken = mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    const user = userEvent.setup()
    render(<SyllableBuilder />)
    expect(screen.getByText('ga')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'ㅁ, m' }))
    await user.click(screen.getByRole('button', { name: 'ㅗ, o' }))
    expect(screen.getByRole('button', { name: 'ㅗ, o' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/ㅗ is a wide vowel, so it sits below ㅁ/)).toBeInTheDocument()
    expect(spoken.at(-1)).toMatchObject({ text: '모', lang: 'ko-KR' })
    // The test voice never finishes, so the button still says "Playing…".
    const count = spoken.length
    await user.click(screen.getByRole('button', { name: /Playing…|Listen to 모/ }))
    expect(spoken).toHaveLength(count + 1)
    expect(spoken.at(-1)).toMatchObject({ text: '모' })
  })

  it('closes the syllable with a final consonant and explains its sound', async () => {
    const spoken = mockSpeech([fakeVoice('Google 한국의', 'ko-KR')])
    const user = userEvent.setup()
    render(<SyllableBuilder />)
    expect(screen.getByRole('button', { name: 'No final consonant' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'ㅇ, silent' }))
    await user.click(screen.getByRole('button', { name: 'ㅗ, o' }))
    await user.click(screen.getByRole('button', { name: 'final ㅅ, t' }))
    expect(spoken.at(-1)).toMatchObject({ text: '옷' })
    expect(screen.getByText('ot')).toBeInTheDocument()
    expect(screen.getByText(/ㅅ is the final consonant \(받침\), so it goes at the bottom, where it says “t”, not “s”/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'No final consonant' }))
    expect(spoken.at(-1)).toMatchObject({ text: '오' })
  })

  it('explains the silent ㅇ and works without a voice', async () => {
    mockSpeech([])
    const user = userEvent.setup()
    render(<SyllableBuilder />)
    await user.click(screen.getByRole('button', { name: 'ㅇ, silent' }))
    expect(screen.getByText(/ㅇ is silent at the start, so 아 is said just “a”/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Listen to/ })).not.toBeInTheDocument()
  })
})
