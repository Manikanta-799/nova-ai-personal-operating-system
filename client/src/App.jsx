import React, { useEffect, useMemo, useState } from "react";
import { Activity, Bot, CheckCircle2, Circle, ClipboardList, Command, FileText, LayoutDashboard, Mic, Plus, Send, Sparkles, Trash2, Zap } from "lucide-react";

const API = "http://localhost:5000/api";
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function App() {
  const [page, setPage] = useState("Overview");
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([{ role: "nova", text: "Hello! I'm NOVA. Try “add task Finish project documentation” or ask me to plan your day." }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const [t, n] = await Promise.all([request("/tasks"), request("/notes")]);
      setTasks(t); setNotes(n); setError("");
    } catch (e) { setError(`${e.message}. Is the backend running on port 5000?`); }
  }
  useEffect(() => { refresh(); }, []);

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;
  const completion = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  async function addTask(e) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      await request("/tasks", { method: "POST", body: JSON.stringify({ title: taskTitle, priority }) });
      setTaskTitle(""); setPriority("Medium"); refresh();
    } catch (e) { setError(e.message); }
  }
  async function toggleTask(task) {
    await request(`/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ completed: !task.completed }) });
    refresh();
  }
  async function deleteTask(id) { await request(`/tasks/${id}`, { method: "DELETE" }); refresh(); }
  async function addNote(e) {
    e.preventDefault();
    try {
      await request("/notes", { method: "POST", body: JSON.stringify({ title: noteTitle, content: noteContent }) });
      setNoteTitle(""); setNoteContent(""); refresh();
    } catch (e) { setError(e.message); }
  }
  async function deleteNote(id) { await request(`/notes/${id}`, { method: "DELETE" }); refresh(); }

  async function sendMessage(e) {
    e.preventDefault();
    if (!message.trim() || busy) return;
    const current = message.trim();
    setChat(c => [...c, { role: "you", text: current }]);
    setMessage(""); setBusy(true);
    try {
      const result = await request("/assistant", { method: "POST", body: JSON.stringify({ message: current }) });
      setChat(c => [...c, { role: "nova", text: result.reply }]);
      refresh();
    } catch (e) { setChat(c => [...c, { role: "nova", text: e.message }]); }
    finally { setBusy(false); }
  }

  function voiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setError("Voice input is not supported in this browser. Try Chrome."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.onresult = event => setMessage(event.results[0][0].transcript);
    recognition.start();
  }

  const nav = [
    ["Overview", LayoutDashboard], ["Tasks", ClipboardList], ["Notes", FileText], ["AI Assistant", Bot]
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Sparkles size={22}/></div><div><b>NOVA<span> AI</span></b><small>PERSONAL OS</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(([name, Icon]) => <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => setPage(name)}><Icon size={18}/>{name}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"></div><span>Local workspace active</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">YOUR PERSONAL COMMAND CENTER</div><h1>{page}</h1></div><div className="top-right"><span className="date">{today}</span><div className="avatar">N</div></div></header>
      {error && <div className="error">{error}<button onClick={() => setError("")}>×</button></div>}

      {page === "Overview" && <section className="content">
        <div className="welcome"><div><div className="eyebrow light">YOUR DAY, IN FOCUS</div><h2>Make today<br/><span>count.</span></h2><p>NOVA is ready to help you organize, focus and move forward.</p><button className="primary" onClick={() => setPage("AI Assistant")}><Sparkles size={16}/> Talk to NOVA</button></div><div className="orb"><div className="orb-core"><Sparkles size={42}/></div></div></div>
        <div className="stats">
          <Stat icon={ClipboardList} label="Total tasks" value={tasks.length} hint="Across your workspace"/>
          <Stat icon={Activity} label="Pending" value={pending} hint="Ready for your focus"/>
          <Stat icon={CheckCircle2} label="Completed" value={completed} hint="Progress made"/>
          <Stat icon={Zap} label="Productivity" value={`${completion}%`} hint="Task completion rate"/>
        </div>
        <div className="section-grid">
          <div className="panel"><div className="panel-head"><div><h3>Priority tasks</h3><p>Your next actions</p></div><button className="text-button" onClick={() => setPage("Tasks")}>View all →</button></div>
            {tasks.filter(t => !t.completed).slice(0, 5).map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask}/>)}
            {pending === 0 && <Empty text="You're all caught up. Add a task to get started."/>}
          </div>
          <div className="panel progress-panel"><div className="panel-head"><div><h3>Daily progress</h3><p>A little progress adds up</p></div><Activity size={18}/></div><div className="progress-ring" style={{"--progress": `${completion * 3.6}deg`}}><div><b>{completion}%</b><small>COMPLETE</small></div></div><p className="center-muted">{completed} of {tasks.length} tasks completed</p><div className="mini-tip"><Sparkles size={16}/><span>{pending ? "Choose one important task and give it your full attention." : "Add your next goal and keep your momentum going."}</span></div></div>
        </div>
      </section>}

      {page === "Tasks" && <section className="content">
        <div className="panel"><div className="panel-head"><div><h3>Task manager</h3><p>Create and track your work</p></div><span className="count-pill">{pending} pending</span></div>
          <form className="task-form" onSubmit={addTask}><input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="What do you need to get done?" required/><select value={priority} onChange={e => setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select><button className="primary"><Plus size={16}/> Add task</button></form>
          {tasks.map(t => <TaskRow key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask}/>)}
          {!tasks.length && <Empty text="No tasks yet. Add your first task above."/>}
        </div>
      </section>}

      {page === "Notes" && <section className="content">
        <div className="panel"><div className="panel-head"><div><h3>Quick notes</h3><p>Keep useful thoughts in one place</p></div></div>
          <form className="note-form" onSubmit={addNote}><input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Note title" required/><textarea value={noteContent} onChange={e => setNoteContent(e.target.value)} placeholder="Write your note..." required/><button className="primary"><Plus size={16}/> Save note</button></form>
          <div className="notes-grid">{notes.map(n => <article className="note-card" key={n.id}><div className="note-card-head"><b>{n.title}</b><button className="icon-button" onClick={() => deleteNote(n.id)}><Trash2 size={15}/></button></div><p>{n.content}</p><small>{new Date(n.createdAt).toLocaleString()}</small></article>)}</div>
          {!notes.length && <Empty text="Your saved notes will appear here."/>}
        </div>
      </section>}

      {page === "AI Assistant" && <section className="content assistant-layout">
        <div className="assistant-intro"><div className="assistant-icon"><Bot size={26}/></div><div><h2>Meet NOVA</h2><p>Your local productivity assistant</p></div></div>
        <div className="chat-box">{chat.map((m, i) => <div key={i} className={`message ${m.role}`}><div className="message-label">{m.role === "you" ? "YOU" : "NOVA"}</div><div className="bubble">{m.text}</div></div>)}{busy && <div className="message nova"><div className="message-label">NOVA</div><div className="bubble">Thinking...</div></div>}</div>
        <div className="suggestions"><button onClick={() => setMessage("Plan my day")}>Plan my day</button><button onClick={() => setMessage("How many tasks do I have?")}>Check my tasks</button><button onClick={() => setMessage("Add task Complete project README")}>Add a task</button></div>
        <form className="chat-form" onSubmit={sendMessage}><input value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask NOVA or type a command..." /><button type="button" className="voice-button" onClick={voiceInput} title="Voice input"><Mic size={18}/></button><button className="send-button" disabled={busy}><Send size={18}/></button></form>
        <p className="disclaimer">Starter assistant uses local command logic. Connect an AI provider to enable open-ended AI conversations.</p>
      </section>}
      <footer> NOVA AI <span>·</span> Personal Life Operating System <span>·</span> Starter Edition</footer>
    </main>
  </div>;
}

function Stat({ icon: Icon, label, value, hint }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{hint}</small></div>;
}
function TaskRow({ task, onToggle, onDelete }) {
  return <div className={`task-row ${task.completed ? "done" : ""}`}><button className="check-button" onClick={() => onToggle(task)}>{task.completed ? <CheckCircle2 size={19}/> : <Circle size={19}/>}</button><span className="task-title">{task.title}</span><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="icon-button" onClick={() => onDelete(task.id)} title="Delete task"><Trash2 size={15}/></button></div>;
}
function Empty({ text }) { return <div className="empty"><Command size={22}/><p>{text}</p></div>; }
