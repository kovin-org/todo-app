import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Task = { id: string; title: string; done: boolean };
type Filter = 'all' | 'open' | 'done';
const storageKey = 'yohaku-tasks';
const examples: Task[] = [
  { id: '1', title: 'Read a book', done: false },
  { id: '2', title: 'Buy milk', done: false },
];
const filters = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Active' },
  { id: 'done', label: 'Completed' },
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
  const cancelledEdit = useRef(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const remaining = tasks.filter(task => !task.done).length;
  const visible = tasks.filter(task => filter === 'all' || task.done === (filter === 'done'));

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
    setTasks(current => [...current, task]);
    setTitle('');
    if (filter === 'done') setFilter('open');
  }

  function saveEdit() {
    if (!editing || cancelledEdit.current) return;
    const updatedTitle = editing.title.trim();
    setTasks(current => updatedTitle
      ? current.map(task => task.id === editing.id ? { ...task, title: updatedTitle } : task)
      : current.filter(task => task.id !== editing.id));
    setEditing(null);
  }

  return (
    <main className="workspace">
      <h1>todos</h1>
      <section className="board" aria-label="To-do list">
        <form className="new-task" onSubmit={addTask}>
          {tasks.length > 0 && <button className="toggle-all" type="button" aria-label={remaining > 0 ? 'Complete all tasks' : 'Reopen all tasks'} onClick={() => setTasks(current => current.map(task => ({ ...task, done: remaining > 0 })))}><ChevronDown size={23} aria-hidden="true" /></button>}
          <input aria-label="New task" placeholder="What needs to be done?" value={title} maxLength={150} onChange={event => setTitle(event.target.value)} enterKeyHint="done" />
        </form>
        {visible.length > 0 && <ul className="tasks">
          {visible.map(task => (
            <li key={task.id} className={task.done ? 'done' : undefined}>
              <label className="task-toggle">
                <input type="checkbox" aria-label={task.title} checked={task.done} onChange={() => setTasks(current => current.map(item => item.id === task.id ? { ...item, done: !item.done } : item))} />
                <span className="checkmark"><Check size={19} aria-hidden="true" /></span>
              </label>
              {editing?.id === task.id ? <form className="edit-task" onSubmit={event => { event.preventDefault(); saveEdit(); }}>
                <input autoFocus aria-label="Edit task" value={editing.title} maxLength={150} onFocus={event => event.currentTarget.select()} onChange={event => setEditing({ ...editing, title: event.target.value })} onBlur={saveEdit} onKeyDown={event => { if (event.key === 'Escape') { cancelledEdit.current = true; setEditing(null); } }} />
              </form> : <button type="button" className="task-title" aria-label={`Edit ${task.title}`} onClick={() => { cancelledEdit.current = false; setEditing(task); }}>{task.title}</button>}
              <button type="button" className="delete" aria-label={`Delete ${task.title}`} onClick={() => setTasks(current => current.filter(item => item.id !== task.id))}><X size={20} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>}
        <div className="task-footer">
          <span className="count" role="status">{remaining} {remaining === 1 ? 'item' : 'items'} left!</span>
          <nav className="filters" aria-label="Filter tasks">
            {filters.map(({ id, label }) => <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
          </nav>
          {tasks.length > remaining && <button className="clear" type="button" onClick={() => setTasks(current => current.filter(task => !task.done))}>Clear completed</button>}
        </div>
      </section>
      <footer className="info">
        <p>Double-click to edit a todo</p>
        <p>{saveFailed ? 'Your changes could not be saved' : 'Tasks are saved in this browser'}</p>
        <p>Inspired by <a href="https://todomvc.com/">TodoMVC</a></p>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
