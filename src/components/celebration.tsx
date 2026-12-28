import { PartyPopper, X } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { playSound } from '@/lib/sounds'

const colors = ['#7c5ce0', '#f2b33d', '#ef7d6a', '#3fa57d', '#5c9ee0']
const showFor = 5000

/**
 * Confetti and a short message when the learner reaches today's goal. It closes by itself after a few seconds.
 * It renders straight into the body, so an open lesson dialog, which hides the rest of the page, doesn't hide it too.
 */
export function GoalCelebration({ xp, onClose }: { xp: number; onClose: () => void }) {
  const [pieces] = useState(() => Array.from({ length: 42 }, (_, index) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.7,
    duration: 2.4 + Math.random() * 1.6,
    spin: Math.round(Math.random() * 720 - 360),
    color: colors[index % colors.length],
  })))

  useEffect(() => {
    playSound('goal')
    const timer = setTimeout(onClose, showFor)
    return () => clearTimeout(timer)
  }, [onClose])

  return createPortal(<div className="celebration">
    <div className="confetti" aria-hidden="true">
      {pieces.map(({ left, delay, duration, spin, color }, index) => <span key={index}
        style={{ left: `${left}%`, background: color, animationDelay: `${delay}s`, animationDuration: `${duration}s`, '--spin': `${spin}deg` } as CSSProperties} />)}
    </div>
    <div className="celebration-toast" role="status">
      <span className="badge-coin tone-butter"><PartyPopper size={24} aria-hidden="true" /></span>
      <div><strong>Daily goal reached!</strong><p>{xp} XP today. Come back tomorrow to keep it going.</p></div>
      <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} aria-hidden="true" /></button>
    </div>
  </div>, document.body)
}
