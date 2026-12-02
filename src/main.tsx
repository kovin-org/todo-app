import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, ListChecks, Plus, Sparkles, Trash2 } from 'lucide-react';
import './style.css';

type Task = { id: string; title: string; done: boolean };
const initialTasks: Task[] = [
  { id: 'plan', title: '今週の予定を整理する', done: false },
  { id: 'walk', title: '散歩に出かける', done: false },
  { id: 'read', title: '本を10ページ読む', done: true },
];
const storageKey = 'hitotsuzutsu.todos';
const filters = [
  { key: 'all', label: 'すべて' },
  { key: 'open', label: '未完了' },
  { key: 'done', label: '完了済み' },
] as const;

function loadTasks(): Task[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved) && saved.every(task =>
      task && typeof task.id === 'string' && typeof task.title === 'string' && typeof task.done === 'boolean')) {
      return saved;
    }
  } catch {
    // The app still works when storage is blocked or unreadable.
  }
  return initialTasks;
}

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]['key']>('all');
  const [canSave, setCanSave] = useState(true);
  const completed = tasks.filter(task => task.done).length;
  const counts = { all: tasks.length, open: tasks.length - completed, done: completed };
  const visible = tasks.filter(task => filter === 'all' || task.done === (filter === 'done'));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }, [tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    const id = crypto.randomUUID();
    setTasks(items => [...items, { id, title, done: false }]);
    setDraft('');
    if (filter === 'done') setFilter('all');
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand"><span className="brand-icon"><ListChecks size={21} aria-hidden="true" /></span>ひとつずつ</div>
          <div className="header-note"><span /> MY TODO LIST</div>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={15} aria-hidden="true" /> SMALL STEPS, GOOD DAYS</p>
            <h1 id="page-title">今日のやること<span>。</span></h1>
            <p className="subtitle">小さな一歩を、ひとつずつ。</p>
          </div>
          <svg className="hero-art" width="216" height="174" viewBox="0 0 216 174" fill="none" aria-hidden="true">
            <circle cx="120" cy="87" r="57" fill="#F2C59F" />
            <g stroke="#A84B30" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M69 27l-7-10m60 3V8m51 20 7-10m6 68h12m-135 1H51m67 67v12m53-24 8 8m-110-8-8 9" />
              <path d="m100 85 14 14 26-29" strokeWidth="3.5" />
              <path d="M37 47v18m-9-9h18m145 55v20m-10-10h20" />
            </g>
            <circle cx="49" cy="113" r="2.5" fill="#A84B30" />
            <circle cx="193" cy="51" r="2.5" fill="#A84B30" />
          </svg>
        </section>
        <section className="board" aria-labelledby="tasks-title">
          <div className="board-heading">
            <h2 id="tasks-title">タスク一覧</h2>
            <div className="progress-summary" role="status"><strong>{completed}</strong> / {tasks.length} 件完了</div>
          </div>
          {tasks.length > 0 && (
            <div className="progress" role="progressbar" aria-label="タスクの進捗" aria-valuenow={completed} aria-valuemax={tasks.length}>
              <div style={{ width: `${completed / tasks.length * 100}%` }} />
            </div>
          )}
          <form className="task-form" onSubmit={addTask}>
            <input aria-label="新しいタスク" placeholder="新しいタスクを入力…" value={draft} onChange={event => setDraft(event.target.value)} maxLength={120} />
            <button className="add-button" type="submit" disabled={!draft.trim()}><Plus size={18} aria-hidden="true" /> 追加</button>
          </form>
          <div className="filters" aria-label="表示するタスク" role="group">
            {filters.map(item => (
              <button type="button" key={item.key} aria-pressed={filter === item.key} onClick={() => setFilter(item.key)}>{item.label} <span>{counts[item.key]}</span></button>
            ))}
          </div>
          {visible.length ? (
            <ul className="task-list">
              {visible.map(task => (
                <li className={task.done ? 'done' : ''} key={task.id}>
                  <label className="task-label">
                    <span className="checkbox"><input type="checkbox" checked={task.done} onChange={() => setTasks(items => items.map(item => item.id === task.id ? { ...item, done: !item.done } : item))} /><Check size={14} aria-hidden="true" /></span>
                    <span className="task-title">{task.title}</span>
                  </label>
                  <button className="delete" type="button" aria-label={`${task.title}を削除`} onClick={() => setTasks(items => items.filter(item => item.id !== task.id))}><Trash2 size={17} aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          ) : <p className="empty">{filter === 'done' ? '完了済みのタスクはありません。' : filter === 'open' ? '未完了のタスクはありません。' : 'まだタスクがありません。上の入力欄から追加できます。'}</p>}
        </section>
        <footer role="status"><span className="footer-dot" />{canSave ? 'タスクはこのブラウザに保存されます' : 'タスクを保存できません。ページを閉じると変更が失われます。'}</footer>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
