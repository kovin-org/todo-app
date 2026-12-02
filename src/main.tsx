import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, CircleCheck, ClipboardList, ListTodo, Plus, Sprout, Trash2 } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Task = { id: string; title: string; done: boolean };
type Filter = 'all' | 'open' | 'done';
const storageKey = 'yohaku-tasks';
const examples: Task[] = [
  { id: '1', title: '今週の予定を整理する', done: false },
  { id: '2', title: '読みかけの本を10ページ読む', done: false },
  { id: '3', title: 'デスク周りを片付ける', done: true },
  { id: '4', title: '買い物リストを作る', done: true },
];
const filters = [
  { id: 'all', label: 'すべてのタスク', icon: ListTodo },
  { id: 'open', label: '未完了', icon: ClipboardList },
  { id: 'done', label: '完了済み', icon: CircleCheck },
] as const;

function readTasks(): Task[] {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) return examples;
    const data: unknown = JSON.parse(saved);
    if (Array.isArray(data) && data.every((item: unknown): item is Task =>
      typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string' &&
      'title' in item && typeof item.title === 'string' && 'done' in item && typeof item.done === 'boolean',
    )) return data;
  } catch {
    // The app can still run in memory if browser storage is unavailable.
  }
  return examples;
}

function App() {
  const [tasks, setTasks] = useState(readTasks);
  const lastTasks = useRef(tasks);
  const [filter, setFilter] = useState<Filter>('all');
  const [title, setTitle] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const counts = { all: tasks.length, open: tasks.filter(task => !task.done).length, done: tasks.filter(task => task.done).length };
  const visible = tasks.filter(task => filter === 'all' || task.done === (filter === 'done'));
  const percent = counts.all ? Math.round(counts.done / counts.all * 100) : 0;
  const activeFilter = filters.find(item => item.id === filter)!;

  useEffect(() => {
    // Opening the app should not overwrite an unreadable stored list.
    if (lastTasks.current === tasks) return;
    lastTasks.current = tasks;
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    const task = { id: crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'), title: title.trim(), done: false };
    setTasks(current => [task, ...current]);
    setTitle('');
    if (filter === 'done') setFilter('open');
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon"><Sprout size={23} aria-hidden="true" /></span>
          <div><strong>余白</strong><span>YOHAKU</span></div>
        </div>
        <nav aria-label="タスクの絞り込み">
          <p className="nav-label">ワークスペース</p>
          {filters.map(({ id, label, icon: Icon }) => (
            <button key={id} className="nav-button" type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              <Icon size={18} aria-hidden="true" /><span>{label}</span><span className="nav-count" aria-hidden="true">{counts[id]}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer"><span className="status-dot" aria-hidden="true" />{saveFailed ? '変更を保存できません' : 'この端末に保存'}</div>
      </aside>
      <main>
        <header className="page-header">
          <p className="eyebrow"><span /> MY WORKSPACE</p>
          <h1>タスクリスト</h1>
          <p>やることを整理して、心に少しの余白を。</p>
        </header>
        <section className="progress-card" aria-labelledby="progress-title">
          <div className="progress-content">
            <p className="progress-kicker"><ArrowUpRight size={15} aria-hidden="true" /> TASK PROGRESS</p>
            <h2 id="progress-title">タスクの進捗</h2>
            <p className="progress-detail"><strong>{counts.done}</strong> / {counts.all} 件 完了</p>
            <div className="progress-line"><progress aria-labelledby="progress-title" value={percent} max={100} /><span>{percent}%</span></div>
          </div>
          <svg className="botanical" viewBox="0 0 300 210" fill="none" aria-hidden="true">
            <circle cx="189" cy="108" r="86" stroke="#648576" strokeOpacity=".55" />
            <circle cx="189" cy="108" r="64" stroke="#648576" strokeOpacity=".5" />
            <path d="M189 22v172M103 108h172" stroke="#648576" strokeOpacity=".4" />
            <path d="M189 207c-1-41 2-87 22-135M191 162c-16-25-27-34-50-44M194 141c18-25 33-36 58-42" stroke="#d5eac4" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M199 106c-3-19 6-39 28-48-1 23-11 39-28 48Z" fill="#cbdfac" />
            <path d="M212 123c10-22 27-31 51-30-12 18-28 31-51 30Z" fill="#9bc9aa" />
            <path d="M185 152c-25-1-43-16-53-41 25 6 46 19 53 41Z" fill="#78ab94" />
            <path d="M191 168c14-15 30-20 50-17-11 15-28 21-50 17Z" fill="#c1d9aa" />
            <path d="M148 62v12m-6-6h12m106-35v10m-5-5h10" stroke="#deebc6" strokeLinecap="round" />
            <circle cx="116" cy="150" r="2" fill="#a9c8a1" /><circle cx="272" cy="143" r="2" fill="#a9c8a1" />
          </svg>
        </section>
        <section className="task-section" aria-labelledby="task-heading">
          <div className="section-header"><h2 id="task-heading">{activeFilter.label}</h2><span>{counts[filter]} 件</span></div>
          <form className="task-form" onSubmit={addTask}>
            <input aria-label="新しいタスク" placeholder="新しいタスクを入力…" value={title} maxLength={150} onChange={event => setTitle(event.target.value)} />
            <button type="submit"><Plus size={18} aria-hidden="true" />追加</button>
          </form>
          {visible.length ? <ul className="tasks">
            {visible.map(task => <li key={task.id}>
              <label className={task.done ? 'task done' : 'task'}>
                <input type="checkbox" checked={task.done} onChange={() => setTasks(current => current.map(item => item.id === task.id ? { ...item, done: !item.done } : item))} />
                <span className="checkmark"><Check size={15} aria-hidden="true" /></span><span className="task-title">{task.title}</span>
              </label>
              <button type="button" className="delete" aria-label={`${task.title}を削除`} onClick={() => setTasks(current => current.filter(item => item.id !== task.id))}><Trash2 size={17} aria-hidden="true" /></button>
            </li>)}
          </ul> : <p className="empty" role="status">{filter === 'all' ? 'タスクはまだありません。上の欄から追加できます。' : '該当するタスクはありません。'}</p>}
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
