import { useState, useEffect, useCallback } from 'react'

const API_URL = 'http://localhost:3001/api'

function App() {
  const [activeTab, setActiveTab] = useState('todos')
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [newLevel, setNewLevel] = useState(1)
  const [xpPopup, setXpPopup] = useState(null)
  const [confetti, setConfetti] = useState([])

  const [xpData, setXpData] = useState({ xp: 0, level: 1, xpForNextLevel: 100, currentLevelXp: 0 })
  const [todos, setTodos] = useState([])
  const [habits, setHabits] = useState([])
  const [newTodo, setNewTodo] = useState({ text: '', priority: 'medium' })
  const [newHabit, setNewHabit] = useState('')
  const [pomodoro, setPomodoro] = useState({
    time: 25 * 60,
    isRunning: false,
    mode: 'work',
    sessions: 0
  })

  const fetchXP = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/xp`)
      const data = await res.json()
      setXpData(data)
    } catch (err) {
      console.error('Failed to fetch XP:', err)
    }
  }, [])

  const fetchTodos = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/todos`)
      const data = await res.json()
      setTodos(data)
    } catch (err) {
      console.error('Failed to fetch todos:', err)
    }
  }, [])

  const fetchHabits = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/habits`)
      const data = await res.json()
      setHabits(data)
    } catch (err) {
      console.error('Failed to fetch habits:', err)
    }
  }, [])

  useEffect(() => {
    fetchXP()
    fetchTodos()
    fetchHabits()
  }, [fetchXP, fetchTodos, fetchHabits])

  const addTodo = async () => {
    if (!newTodo.text.trim()) return
    try {
      const res = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      })
      const data = await res.json()
      setTodos([...todos, data])
      setNewTodo({ text: '', priority: 'medium' })
    } catch (err) {
      console.error('Failed to add todo:', err)
    }
  }

  const toggleTodo = async (todo) => {
    try {
      const res = await fetch(`${API_URL}/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed })
      })
      const data = await res.json()
      
      if (data.xpGained > 0) {
        showXpPopup(data.xpGained)
        if (data.levelUp) {
          setNewLevel(data.level)
          setShowLevelUp(true)
          createConfetti()
        }
      }
      
      setXpData(prev => ({ ...prev, xp: prev.xp + data.xpGained }))
      setTodos(todos.map(t => t.id === todo.id ? data.todo : t))
    } catch (err) {
      console.error('Failed to toggle todo:', err)
    }
  }

  const deleteTodo = async (id) => {
    try {
      await fetch(`${API_URL}/todos/${id}`, { method: 'DELETE' })
      setTodos(todos.filter(t => t.id !== id))
    } catch (err) {
      console.error('Failed to delete todo:', err)
    }
  }

  const addHabit = async () => {
    if (!newHabit.trim()) return
    try {
      const res = await fetch(`${API_URL}/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newHabit })
      })
      const data = await res.json()
      setHabits([...habits, data])
      setNewHabit('')
    } catch (err) {
      console.error('Failed to add habit:', err)
    }
  }

  const toggleHabitDay = async (habit, date) => {
    try {
      const res = await fetch(`${API_URL}/habits/${habit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleDate: date })
      })
      const data = await res.json()
      
      if (data.xpGained > 0) {
        showXpPopup(data.xpGained)
        if (data.levelUp) {
          setNewLevel(data.level)
          setShowLevelUp(true)
          createConfetti()
        }
      }
      
      setXpData(prev => ({ ...prev, xp: prev.xp + data.xpGained }))
      setHabits(habits.map(h => h.id === habit.id ? data.habit : h))
    } catch (err) {
      console.error('Failed to toggle habit:', err)
    }
  }

  const deleteHabit = async (id) => {
    try {
      await fetch(`${API_URL}/habits/${id}`, { method: 'DELETE' })
      setHabits(habits.filter(h => h.id !== id))
    } catch (err) {
      console.error('Failed to delete habit:', err)
    }
  }

  const showXpPopup = (amount) => {
    setXpPopup(`+${amount} XP`)
    setTimeout(() => setXpPopup(null), 1000)
  }

  const createConfetti = () => {
    const colors = ['#ff77a8', '#ffccac', '#f9e27c', '#a7f070', '#99e5e5', '#b4a7d6']
    const pieces = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100 + '%',
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5 + 's'
    }))
    setConfetti(pieces)
    setTimeout(() => setConfetti([]), 1500)
  }

  const addPomodoroXP = async () => {
    try {
      const res = await fetch(`${API_URL}/xp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 25 })
      })
      const data = await res.json()
      
      if (data.leveledUp) {
        setNewLevel(data.level)
        setShowLevelUp(true)
        createConfetti()
      }
      
      setXpData(data)
    } catch (err) {
      console.error('Failed to add pomodoro XP:', err)
    }
  }

  useEffect(() => {
    let interval
    if (pomodoro.isRunning && pomodoro.time > 0) {
      interval = setInterval(() => {
        setPomodoro(prev => ({ ...prev, time: prev.time - 1 }))
      }, 1000)
    } else if (pomodoro.time === 0) {
      if (pomodoro.isRunning) {
        if (Notification.permission === 'granted') {
          new Notification('Pixel Journal', {
            body: pomodoro.mode === 'work' ? 'Time for a break!' : 'Back to work!',
            icon: '🎮'
          })
        }
        addPomodoroXP()
        createConfetti()
        
        if (pomodoro.mode === 'work') {
          setPomodoro(prev => ({
            ...prev,
            time: prev.sessions % 4 === 3 ? 15 * 60 : 5 * 60,
            isRunning: false,
            mode: 'break',
            sessions: prev.sessions + 1
          }))
        } else {
          setPomodoro(prev => ({
            ...prev,
            time: 25 * 60,
            isRunning: false,
            mode: 'work'
          }))
        }
      }
    }
    return () => clearInterval(interval)
  }, [pomodoro.isRunning, pomodoro.time, pomodoro.mode, pomodoro.sessions])

  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}<span class="colon">:</span>${secs.toString().padStart(2, '0')}`
  }

  const getLast7Days = () => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      days.push(d.toISOString().split('T')[0])
    }
    return days
  }

  const getDayName = (dateStr) => {
    return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(dateStr).getDay()]
  }

  const isCompleted = (habit, date) => {
    const entry = habit.history.find(h => h.date === date)
    return entry?.completed
  }

  const getStreak = (habit) => {
    let streak = 0
    const today = new Date().toISOString().split('T')[0]
    let currentDate = today
    
    while (true) {
      const completed = habit.history.find(h => h.date === currentDate)?.completed
      if (completed) {
        streak++
        const d = new Date(currentDate)
        d.setDate(d.getDate() - 1)
        currentDate = d.toISOString().split('T')[0]
      } else {
        break
      }
    }
    return streak
  }

  const completedTasks = todos.filter(t => t.completed).length
  const xpPercent = (xpData.currentLevelXp / xpData.xpForNextLevel) * 100

  return (
    <div className="app-container">
      <div className="device-frame">
        <div className="device-header">
          <h1>
            <span className="pixel-star">★</span>
            PIXEL JOURNAL
            <span className="pixel-star">★</span>
          </h1>
        </div>

        <div className="tab-bar">
          <button 
            className={`tab-btn ${activeTab === 'todos' ? 'active' : ''}`}
            onClick={() => setActiveTab('todos')}
          >
            <span className="tab-icon">📝</span>
            TODO
          </button>
          <button 
            className={`tab-btn ${activeTab === 'habits' ? 'active' : ''}`}
            onClick={() => setActiveTab('habits')}
          >
            <span className="tab-icon">🎯</span>
            HABITS
          </button>
          <button 
            className={`tab-btn ${activeTab === 'pomodoro' ? 'active' : ''}`}
            onClick={() => setActiveTab('pomodoro')}
          >
            <span className="tab-icon">🍅</span>
            POMO
          </button>
        </div>

        <div className="content-area">
          <div className="screen">
            {activeTab === 'todos' && (
              <>
                <h2 className="screen-title">~ ADVENTURE QUEST LOG ~</h2>
                <div className="input-row">
                  <input
                    type="text"
                    className="pixel-input"
                    placeholder="New quest..."
                    value={newTodo.text}
                    onChange={(e) => setNewTodo({ ...newTodo, text: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                  />
                  <select
                    className="priority-select"
                    value={newTodo.priority}
                    onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value })}
                  >
                    <option value="low">Easy</option>
                    <option value="medium">Med</option>
                    <option value="high">Hard</option>
                  </select>
                  <button className="pixel-btn" onClick={addTodo}>+</button>
                </div>

                {todos.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-cat">🐱</div>
                    <p className="empty-text">No quests yet!<br />Start your adventure~</p>
                  </div>
                ) : (
                  <div className="task-list">
                    {todos.map(todo => (
                      <div 
                        key={todo.id} 
                        className={`task-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`}
                        onClick={() => !todo.completed && toggleTodo(todo)}
                      >
                        <div className={`checkbox ${todo.completed ? 'checked' : ''}`}>
                          {todo.completed && <span className="check-icon">✓</span>}
                        </div>
                        <span className="task-text">{todo.text}</span>
                        <button 
                          className="delete-btn" 
                          onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id) }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'habits' && (
              <>
                <h2 className="screen-title">~ DAILY HABITS ~</h2>
                <div className="input-row">
                  <input
                    type="text"
                    className="pixel-input"
                    placeholder="New habit..."
                    value={newHabit}
                    onChange={(e) => setNewHabit(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addHabit()}
                  />
                  <button className="pixel-btn" onClick={addHabit}>+</button>
                </div>

                {habits.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-cat">🎯</div>
                    <p className="empty-text">No habits tracked yet!<br />Build your routine~</p>
                  </div>
                ) : (
                  <div className="habit-list">
                    {habits.map(habit => {
                      const days = getLast7Days()
                      const streak = getStreak(habit)
                      return (
                        <div key={habit.id} className="habit-item">
                          <div className="habit-header">
                            <span className="habit-name">{habit.name}</span>
                            <span className="habit-streak">
                              {streak > 0 && <span className="streak-fire">🔥</span>}
                              {streak} day{streak !== 1 ? 's' : ''}
                            </span>
                            <button 
                              className="delete-btn" 
                              onClick={() => deleteHabit(habit.id)}
                            >
                              ✕
                            </button>
                          </div>
                          <div className="habit-grid">
                            {days.map(date => (
                              <div
                                key={date}
                                className={`day-cell ${isCompleted(habit, date) ? 'completed' : ''}`}
                                onClick={() => toggleHabitDay(habit, date)}
                              >
                                {isCompleted(habit, date) ? '✓' : getDayName(date)}
                              </div>
                            ))}
                          </div>
                          <div className="day-label">Last 7 Days</div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}

            {activeTab === 'pomodoro' && (
              <>
                <h2 className="screen-title">~ FOCUS TIMER ~</h2>
                <div className="pomodoro-container">
                  <div className="mode-buttons">
                    <button 
                      className={`mode-btn ${pomodoro.mode === 'work' ? 'active' : ''}`}
                      onClick={() => setPomodoro(prev => ({ ...prev, mode: 'work', time: 25 * 60, isRunning: false }))}
                    >
                      WORK
                    </button>
                    <button 
                      className={`mode-btn ${pomodoro.mode === 'short' ? 'active' : ''}`}
                      onClick={() => setPomodoro(prev => ({ ...prev, mode: 'short', time: 5 * 60, isRunning: false }))}
                    >
                      BREAK
                    </button>
                    <button 
                      className={`mode-btn ${pomodoro.mode === 'long' ? 'active' : ''}`}
                      onClick={() => setPomodoro(prev => ({ ...prev, mode: 'long', time: 15 * 60, isRunning: false }))}
                    >
                      LONG
                    </button>
                  </div>

                  <div className={`timer-display ${pomodoro.isRunning ? 'active' : ''}`}>
                    <div 
                      className={`timer-digits ${pomodoro.time <= 10 && pomodoro.isRunning ? 'alert' : pomodoro.time <= 60 ? 'warning' : ''}`}
                      dangerouslySetInnerHTML={{ __html: formatTime(pomodoro.time) }}
                    />
                  </div>

                  <div className="control-buttons">
                    <button 
                      className="control-btn reset"
                      onClick={() => setPomodoro(prev => ({ 
                        ...prev, 
                        time: prev.mode === 'work' ? 25 * 60 : prev.mode === 'short' ? 5 * 60 : 15 * 60,
                        isRunning: false 
                      }))}
                    >
                      ↺
                    </button>
                    <button 
                      className="control-btn play"
                      onClick={() => setPomodoro(prev => ({ ...prev, isRunning: !prev.isRunning }))}
                    >
                      {pomodoro.isRunning ? '⏸' : '▶'}
                    </button>
                    <button 
                      className="control-btn"
                      onClick={() => {
                        setPomodoro(prev => {
                          if (prev.mode === 'work') {
                            return {
                              ...prev,
                              mode: prev.sessions % 4 === 3 ? 'long' : 'short',
                              time: prev.sessions % 4 === 3 ? 15 * 60 : 5 * 60,
                              sessions: prev.sessions + 1,
                              isRunning: false
                            }
                          } else {
                            return {
                              ...prev,
                              mode: 'work',
                              time: 25 * 60,
                              isRunning: false
                            }
                          }
                        })
                      }}
                    >
                      ⏭
                    </button>
                  </div>

                  <div className="tomato-track">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span key={i} className={`tomato ${i < pomodoro.sessions % 8 ? 'filled' : ''}`}>
                        🍅
                      </span>
                    ))}
                  </div>
                  <p className="pomo-label">Sessions completed: {pomodoro.sessions}</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="device-footer">
          <div className="battery">
            <div className="battery-icon">
              <div className="battery-body">
                <div className="battery-level" style={{ width: '80%' }}></div>
              </div>
              <div className="battery-tip"></div>
            </div>
          </div>
          <div className="level-display">
            <span>LV {xpData.level}</span>
            <div className="xp-bar">
              <div className="xp-fill" style={{ width: `${xpPercent}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {showLevelUp && (
        <div className="level-up-overlay" onClick={() => setShowLevelUp(false)}>
          <div className="level-up-content">
            <div className="level-up-text">LEVEL UP!</div>
            <div className="level-up-number">{newLevel}</div>
            <button className="level-up-close">AWESOME!</button>
          </div>
        </div>
      )}

      {xpPopup && <div className="xp-popup">{xpPopup}</div>}

      {confetti.length > 0 && (
        <div className="confetti">
          {confetti.map(piece => (
            <div
              key={piece.id}
              className="confetti-piece"
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default App
