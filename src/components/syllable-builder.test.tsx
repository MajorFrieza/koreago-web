import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { basicConsonants, basicVowels, buildSyllable, sitsRight } from '@/lib/hangul'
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

  it('explains the silent ㅇ and works without a voice', async () => {
    mockSpeech([])
    const user = userEvent.setup()
    render(<SyllableBuilder />)
    await user.click(screen.getByRole('button', { name: 'ㅇ, silent' }))
    expect(screen.getByText(/ㅇ is silent at the start, so 아 is said just “a”/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Listen to/ })).not.toBeInTheDocument()
  })
})
