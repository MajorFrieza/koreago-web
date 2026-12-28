import { useState } from 'react'

/*
 * Short sound effects, made on the fly with the Web Audio API, so there are no audio files to download.
 * They are on unless the learner turns them off from the header.
 */

export type Sound = 'right' | 'wrong' | 'goal'
export const soundsKey = 'koreago:sounds'

/** The choice made in this visit when storage is blocked, so it still applies. */
let chosen: boolean | undefined

export function soundsOn() {
  if (chosen !== undefined) return chosen
  try {
    return localStorage.getItem(soundsKey) !== 'off'
  } catch {
    return true
  }
}

/** Each sound is a few notes: [frequency in Hz, start in seconds, length in seconds]. */
const tunes: Record<Sound, { wave: OscillatorType; notes: [number, number, number][] }> = {
  right: { wave: 'sine', notes: [[659, 0, 0.12], [988, 0.09, 0.22]] },
  wrong: { wave: 'triangle', notes: [[247, 0, 0.16], [196, 0.13, 0.28]] },
  goal: { wave: 'sine', notes: [[523, 0, 0.16], [659, 0.13, 0.16], [784, 0.26, 0.16], [1047, 0.39, 0.5]] },
}

let context: AudioContext | undefined

function audioContext() {
  const Context = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Context) return undefined
  if (!(context instanceof Context)) context = new Context()
  if (context.state === 'suspended') void context.resume()
  return context
}

/** Plays a sound effect, unless they're turned off or the browser can't play them. Never throws. */
export function playSound(sound: Sound) {
  if (!soundsOn()) return
  try {
    const audio = audioContext()
    if (!audio) return
    const { wave, notes } = tunes[sound]
    const now = audio.currentTime
    for (const [frequency, start, length] of notes) {
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      tone.type = wave
      tone.frequency.value = frequency
      volume.gain.setValueAtTime(0.0001, now + start)
      volume.gain.exponentialRampToValueAtTime(0.16, now + start + 0.015)
      volume.gain.exponentialRampToValueAtTime(0.0001, now + start + length)
      tone.connect(volume).connect(audio.destination)
      tone.start(now + start)
      tone.stop(now + start + length + 0.05)
    }
  } catch {
    // Audio is a nice extra: if the browser refuses, carry on silently.
  }
}

export function useSoundSetting() {
  const [on, setOn] = useState(soundsOn)

  function choose(next: boolean) {
    try {
      if (next) localStorage.removeItem(soundsKey)
      else localStorage.setItem(soundsKey, 'off')
      chosen = undefined
    } catch {
      chosen = next // Storage blocked: the setting still applies for this visit.
    }
    setOn(next)
  }

  return [on, choose] as const
}
