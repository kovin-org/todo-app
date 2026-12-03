import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Task = { id: string; title: string; done: boolean };
const storageKey = 'yohaku-tasks';
const examples: Task[] = [
  { id: '1', title: 'Legs day', done: false },
  { id: '2', title: 'Groceries', done: true },
  { id: '3', title: 'Laundry', done: true },
];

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
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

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
  }

  function saveEdit() {
    if (!editing || cancelledEdit.current) return;
    const updatedTitle = editing.title.trim();
    if (updatedTitle) {
      setTasks(current => current.map(task => task.id === editing.id ? { ...task, title: updatedTitle } : task));
    }
    setEditing(null);
  }

  return (
    <main className="board">
      <h1>Todos <span aria-hidden="true">✅</span></h1>
      {tasks.length > 0 && <ul className="tasks" aria-label="To-do list">
        {tasks.map(task => (
          <li key={task.id} className={task.done ? 'done' : undefined}>
            <label className="task-toggle">
              <input type="checkbox" aria-label={task.title} checked={task.done} onChange={() => setTasks(current => current.map(item => item.id === task.id ? { ...item, done: !item.done } : item))} />
            </label>
            {editing?.id === task.id ? <form className="edit-task" onSubmit={event => { event.preventDefault(); saveEdit(); }}>
              <input autoFocus aria-label="Edit task" value={editing.title} maxLength={150} onFocus={event => event.currentTarget.select()} onChange={event => setEditing({ ...editing, title: event.target.value })} onBlur={saveEdit} onKeyDown={event => { if (event.key === 'Escape') { cancelledEdit.current = true; setEditing(null); } }} />
            </form> : <button type="button" className="task-title" aria-label={`Edit ${task.title}`} onClick={() => { cancelledEdit.current = false; setEditing(task); }}>{task.title}</button>}
            <button type="button" className="action delete" aria-label={`Delete ${task.title}`} onClick={() => setTasks(current => current.filter(item => item.id !== task.id))}>Delete</button>
          </li>
        ))}
      </ul>}
      <form className="new-task" onSubmit={addTask}>
        <input aria-label="New task" placeholder="New Todo ..." value={title} maxLength={150} onChange={event => setTitle(event.target.value)} enterKeyHint="done" />
        <button className="action create" type="submit">Create</button>
      </form>
      {saveFailed && <p className="save-error" role="status">Your changes could not be saved.</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
