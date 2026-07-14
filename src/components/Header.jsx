import { useState, useEffect } from 'react'
import { getNextHolidayAsync } from '../utils/holiday'

export default function Header({ dailyTheme, isWorking, onToggleWorking }) {
  const [nextHoliday, setNextHoliday] = useState(null)
  const now = new Date()
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const dateStr = `${now.getMonth() + 1}/${now.getDate()} 周${weekdays[now.getDay()]}`

  useEffect(() => {
    getNextHolidayAsync().then(setNextHoliday)
  }, [])

  return (
    <header className="header">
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
            <span className="work-state" role="status" aria-live="polite">
              <span className="work-dot" aria-hidden="true" />
              {isWorking ? '上班中' : '未上班'}
            </span>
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
        <div className="character-avatars">
          {dailyTheme.avatars.map((avatar, index) => (
            <img 
              key={index}
              src={avatar.src} 
              alt={avatar.name}
              className="character-img"
              style={{ borderColor: avatar.color }}
            />
          ))}
        </div>
      )}
    </header>
  )
}
