import { useEffect, useState } from 'react'

const STORAGE_KEY = 'bocchitodo:last-toilet-at'

function loadLastToiletAt(workStartedAt) {
  if (!workStartedAt) return null
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY))
    return Number.isFinite(saved) && saved > 0 && saved >= workStartedAt ? saved : null
  } catch {
    return null
  }
}

function formatElapsed(elapsedMs) {
  const totalSeconds = Math.floor(elapsedMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

function formatRecordedAt(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  if (isToday) return `今天 ${hours}:${minutes}`
  return `${date.getMonth() + 1}/${date.getDate()} ${hours}:${minutes}`
}

export default function ToiletTimer({ workStartedAt }) {
  const [lastToiletAt, setLastToiletAt] = useState(() => loadLastToiletAt(workStartedAt))
  const [now, setNow] = useState(() => Date.now())
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (lastToiletAt === null) return undefined

    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [lastToiletAt])

  useEffect(() => {
    if (!feedback) return undefined
    const timer = window.setTimeout(() => setFeedback(''), 2400)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const recordToilet = () => {
    const recordedAt = Date.now()
    setLastToiletAt(recordedAt)
    setNow(recordedAt)
    setFeedback('已记录, 现在开始重新计时')
    try {
      localStorage.setItem(STORAGE_KEY, String(recordedAt))
    } catch {
      /* localStorage 不可用时仍保留当前页面计时 */
    }
  }

  const hasRecord = lastToiletAt !== null
  const elapsed = hasRecord ? Math.max(0, now - lastToiletAt) : 0

  return (
    <section className="toilet-timer" aria-label="如厕计时">
      <div className="toilet-timer-copy">
        <span className="toilet-timer-label">距上次入厕</span>
        <strong className={`toilet-timer-value${hasRecord ? '' : ' is-empty'}`}>
          {hasRecord ? formatElapsed(elapsed) : '尚未记录'}
        </strong>
        <span className="toilet-timer-meta">
          {hasRecord ? `上次记录于 ${formatRecordedAt(lastToiletAt)}` : '记录后开始计时'}
        </span>
        {feedback && <span className="toilet-timer-feedback" role="status" aria-live="polite">{feedback}</span>}
      </div>
      <button
        className="toilet-timer-button"
        type="button"
        onClick={recordToilet}
      >
        记录现在
      </button>
    </section>
  )
}
