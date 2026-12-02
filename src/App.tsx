import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

type Task = { id: string; title: string; completed: boolean }
const storageKey = 'todo-app.tasks'
const filters = [
  { label: 'すべて', value: 'all' },
  { label: '未完了', value: 'active' },
  { label: '完了済み', value: 'completed' },
] as const

type Filter = (typeof filters)[number]['value']

function readTasks(): Task[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(stored)) return []
    const ids = new Set<string>()
    return stored.filter((task): task is Task => {
      if (task == null || typeof task.id !== 'string' || !task.id || ids.has(task.id) ||
          typeof task.title !== 'string' || !task.title.trim() || typeof task.completed !== 'boolean') return false
      ids.add(task.id)
      return true
    })
  } catch {
    return []
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks)
  const initialTasks = useRef(tasks)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [storageError, setStorageError] = useState(false)
  const completed = tasks.filter((task) => task.completed).length
  const visible = tasks.filter((task) => filter === 'all' || task.completed === (filter === 'completed'))

  useEffect(() => {
    if (tasks === initialTasks.current) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [tasks])

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    const task = { id: crypto.getRandomValues(new Uint32Array(4)).join('-'), title: trimmed, completed: false }
    setTasks((previous) => [...previous, task])
    setTitle('')
    if (filter === 'completed') setFilter('all')
  }

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">TODO APP</p>
        <h1>マイタスク</h1>
        <p className="intro">やることを書き出して、ひとつずつ片づけよう。</p>
        <svg className="hero-art" viewBox="0 0 160 128" fill="none" aria-hidden="true">
          <circle cx="87" cy="64" r="52" fill="#d3e5d1" />
          <g transform="rotate(10 83 63)">
            <rect x="53" y="26" width="65" height="82" rx="12" fill="#adc8ad" />
            <rect x="48" y="21" width="65" height="82" rx="12" fill="#f9fcf5" stroke="#6a9278" strokeWidth="2" />
            <path d="m60 42 4 4 7-8m-11 23 4 4 7-8m-11 23 4 4 7-8" stroke="#477959" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M79 42h22M79 61h22M79 80h17" stroke="#a7c2aa" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M131 21v14m-7-7h14M29 75v10m-5-5h10" stroke="#6a9278" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </header>

      <section className="board" aria-labelledby="tasks-heading">
        <div className="board-heading">
          <h2 id="tasks-heading">タスク一覧</h2>
          <p className="count" aria-live="polite">{tasks.length - completed} 件の未完了</p>
        </div>
        <form onSubmit={addTask}>
          <input aria-label="新しいタスク" placeholder="新しいタスクを入力…" value={title} onChange={(event) => setTitle(event.target.value)} />
          <button className="add" type="submit" disabled={!title.trim()}>＋ 追加</button>
        </form>
        {storageError && <p className="warning" role="status">ブラウザに保存できませんでした。ページを閉じると変更が失われます。</p>}
        <div className="filters" role="group" aria-label="表示するタスク">
          {filters.map(({ label, value }) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
        {visible.length > 0 ? (
          <ul className="tasks">
            {visible.map((task) => (
              <li key={task.id} className="task">
                <label>
                  <input type="checkbox" checked={task.completed} onChange={() => setTasks((previous) => previous.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))} />
                  <span>{task.title}</span>
                </label>
                <button className="delete" type="button" aria-label={`${task.title}を削除`} onClick={() => setTasks((previous) => previous.filter((item) => item.id !== task.id))}>×</button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <span className="empty-icon" aria-hidden="true">✓</span>
            <p>{filter === 'active' ? '未完了のタスクはありません' : filter === 'completed' ? '完了済みのタスクはありません' : 'まだタスクがありません'}</p>
            {filter === 'all' && <small>上の入力欄からタスクを追加しましょう。</small>}
          </div>
        )}
      </section>
    </main>
  )
}
