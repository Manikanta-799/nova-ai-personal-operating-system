import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());

function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { tasks: [], notes: [] }; }
}
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}
function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "NOVA AI" }));

app.get("/api/tasks", (_req, res) => res.json(readDB().tasks));
app.post("/api/tasks", (req, res) => {
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "Task title is required" });
  const db = readDB();
  const task = {
    id: makeId(), title,
    priority: ["Low", "Medium", "High"].includes(req.body.priority) ? req.body.priority : "Medium",
    dueDate: req.body.dueDate || "",
    completed: false,
    createdAt: new Date().toISOString()
  };
  db.tasks.unshift(task); writeDB(db); res.status(201).json(task);
});
app.patch("/api/tasks/:id", (req, res) => {
  const db = readDB();
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  if (typeof req.body.completed === "boolean") task.completed = req.body.completed;
  if (typeof req.body.title === "string" && req.body.title.trim()) task.title = req.body.title.trim();
  if (req.body.priority) task.priority = req.body.priority;
  writeDB(db); res.json(task);
});
app.delete("/api/tasks/:id", (req, res) => {
  const db = readDB();
  db.tasks = db.tasks.filter(t => t.id !== req.params.id);
  writeDB(db); res.json({ success: true });
});

app.get("/api/notes", (_req, res) => res.json(readDB().notes));
app.post("/api/notes", (req, res) => {
  const title = String(req.body.title || "").trim();
  const content = String(req.body.content || "").trim();
  if (!title || !content) return res.status(400).json({ error: "Title and note content are required" });
  const db = readDB();
  const note = { id: makeId(), title, content, createdAt: new Date().toISOString() };
  db.notes.unshift(note); writeDB(db); res.status(201).json(note);
});
app.delete("/api/notes/:id", (req, res) => {
  const db = readDB();
  db.notes = db.notes.filter(n => n.id !== req.params.id);
  writeDB(db); res.json({ success: true });
});

// A deterministic local assistant for the starter version.
// Replace/extend this endpoint with an LLM provider when an API key is configured.
app.post("/api/assistant", (req, res) => {
  const message = String(req.body.message || "").trim();
  if (!message) return res.status(400).json({ error: "Please enter a message" });
  const db = readDB();
  const lower = message.toLowerCase();

  if (lower.startsWith("add task ") || lower.startsWith("remind me to ")) {
    const title = message.replace(/^add task\s+/i, "").replace(/^remind me to\s+/i, "").trim();
    if (!title) return res.json({ reply: "Tell me what task you want to add." });
    const task = { id: makeId(), title, priority: "Medium", dueDate: "", completed: false, createdAt: new Date().toISOString() };
    db.tasks.unshift(task); writeDB(db);
    return res.json({ reply: `I've added "${title}" to your task list.`, action: "task_created", task });
  }
  if (lower.includes("how many") && lower.includes("task")) {
    const pending = db.tasks.filter(t => !t.completed).length;
    const done = db.tasks.filter(t => t.completed).length;
    return res.json({ reply: `You have ${pending} pending task(s) and ${done} completed task(s).` });
  }
  if (lower.includes("daily plan") || lower.includes("plan my day")) {
    const pending = db.tasks.filter(t => !t.completed);
    const plan = pending.slice(0, 5).map((t, i) => `${i + 1}. ${t.title} (${t.priority} priority)`);
    return res.json({ reply: plan.length ? `Here is a simple plan based on your pending tasks:\n${plan.join("\n")}` : "You have no pending tasks. Add a task to start planning." });
  }
  if (lower.includes("hello") || lower.includes("hi")) {
    return res.json({ reply: "Hello! I'm NOVA. You can ask me to add a task, create a daily plan, or check your pending tasks." });
  }
  return res.json({ reply: "I'm the NOVA starter assistant. Try: 'add task Finish DBMS assignment', 'plan my day', or 'how many tasks do I have?' You can connect an AI API later for open-ended conversations." });
});

app.listen(PORT, () => console.log(`NOVA AI server running at http://localhost:${PORT}`));
