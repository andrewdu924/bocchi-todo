import { useEffect, useState } from 'react'

const STORAGE_KEY = 'bocchitodo:last-toilet-at'

function loadLastToiletAt() {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY))
    return Number.isFinite(saved) && saved > 0 ? saved : null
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

export default function ToiletTimer() {
  const [lastToiletAt, setLastToiletAt] = useState(loadLastToiletAt)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (lastToiletAt === null) return undefined

    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [lastToiletAt])

  const recordToilet = () => {
    const recordedAt = Date.now()
    setLastToiletAt(recordedAt)
    setNow(recordedAt)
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
        <span className="toilet-timer-label">距上次上厕所</span>
        <strong className="toilet-timer-value">
          {hasRecord ? formatElapsed(elapsed) : '--:--:--'}
        </strong>
        <span className="toilet-timer-meta">
          {hasRecord ? `上次记录于 ${formatRecordedAt(lastToiletAt)}` : '点击按钮开始记录'}
        </span>
      </div>
      <button
        className="toilet-timer-button"
        type="button"
        onClick={recordToilet}
      >
        {hasRecord ? '再次记录' : '记录如厕'}
      </button>
    </section>
  )
}
