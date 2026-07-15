import { useEffect, useState } from 'react'
import ToiletTimer from './ToiletTimer'

function formatWorkDuration(elapsedMs) {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

export default function WorkSessionPanel({ isWorking, workStartedAt, onToggleWorking }) {
  const [currentTime, setCurrentTime] = useState(() => Date.now())

  useEffect(() => {
    if (!isWorking || !workStartedAt) return undefined
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [isWorking, workStartedAt])

  const workDuration = isWorking && workStartedAt
    ? formatWorkDuration(currentTime - workStartedAt)
    : null

  return (
    <section
      className={`work-session-panel${isWorking ? ' working' : ' idle'}`}
      aria-label="工作与入厕状态"
    >
      <div className="work-session-top">
        <div className="work-session-info">
          <span className="work-state" role="status" aria-live="polite">
            <span className="work-dot" aria-hidden="true" />
            {isWorking ? '上班中' : '未上班'}
          </span>
          <span className="work-duration">
            {workDuration ? `已工作 ${workDuration}` : '入厕计时将在开始工作后自动显示'}
          </span>
        </div>
        <button
          className="work-toggle-button"
          type="button"
          aria-pressed={isWorking}
          aria-label={isWorking ? '点击下班并停止入厕计时' : '点击开始上班并显示入厕计时'}
          onClick={onToggleWorking}
        >
          {isWorking ? '下班' : '开始上班'}
        </button>
      </div>

      {isWorking ? (
        <ToiletTimer workStartedAt={workStartedAt} />
      ) : (
        <div className="work-session-placeholder">
          <span>开始工作后, 这里会自动显示距上次入厕的时间</span>
          <span className="work-session-hint">每次点击“记录现在”都会重新开始计时</span>
        </div>
      )}
    </section>
  )
}
