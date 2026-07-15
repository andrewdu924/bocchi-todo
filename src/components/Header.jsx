import { useState, useEffect } from 'react'
import { getNextHolidayAsync } from '../utils/holiday'

function formatWorkDuration(elapsedMs) {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

export default function Header({ dailyTheme, isWorking, workStartedAt, onToggleWorking }) {
  const [nextHoliday, setNextHoliday] = useState(null)
  const [currentTime, setCurrentTime] = useState(() => Date.now())
  const now = new Date()
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const dateStr = `${now.getMonth() + 1}/${now.getDate()} 周${weekdays[now.getDay()]}`

  useEffect(() => {
    getNextHolidayAsync().then(setNextHoliday)
  }, [])

  useEffect(() => {
    if (!isWorking || !workStartedAt) return undefined
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [isWorking, workStartedAt])

  return (
    <header className="header">
      <span className="header-kicker" aria-hidden="true">✦ BOCCHI LIVE HOUSE / DAILY PLANNER</span>
      <div className="header-left">
        <h1 className="app-title"><span style={{ color: dailyTheme.color }}>ボッチ</span>Todo</h1>
        <div className="date-row">
          <span className="date-badge">{dateStr}</span>
          {nextHoliday && (
            <span className="holiday-countdown">
              距{nextHoliday.name}还有{nextHoliday.days}天
            </span>
          )}
          <div className={`work-control${isWorking ? ' working' : ''}`}>
            <div className="work-info">
              <span className="work-state" role="status" aria-live="polite">
                <span className="work-dot" aria-hidden="true" />
                {isWorking ? '上班中' : '未上班'}
              </span>
              <span className="work-duration">
                {isWorking && workStartedAt
                  ? `已工作 ${formatWorkDuration(currentTime - workStartedAt)}`
                  : '准备开始'}
              </span>
            </div>
            <button
              className="work-toggle-button"
              type="button"
              aria-pressed={isWorking}
              aria-label={isWorking ? '点击下班并停止如厕计时' : '点击上班并开始如厕计时'}
              onClick={onToggleWorking}
            >
              {isWorking ? '下班' : '上班'}
            </button>
          </div>
        </div>
      </div>
      {dailyTheme.avatars && dailyTheme.avatars.length > 0 && (
        <div className="character-avatars" aria-hidden="true">
          {dailyTheme.avatars.map((avatar, index) => (
            <img 
              key={index}
              src={avatar.src} 
              alt=""
              className="character-img"
              style={{ borderColor: avatar.color }}
            />
          ))}
        </div>
      )}
    </header>
  )
}
