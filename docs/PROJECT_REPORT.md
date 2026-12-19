# NOVA AI – Intelligent Personal Life Operating System

## 1. Abstract
NOVA AI is a web-based personal productivity workspace designed to bring task management, note keeping, progress tracking and assistant-style interaction into one application. The starter implementation provides a dashboard, task and note modules, and a local command assistant. The system uses a React frontend and a Node.js/Express backend with JSON-file persistence. It is designed as an extensible foundation for future integration of large language models, calendar services and notification systems.

## 2. Problem Statement
Users often distribute their productivity activities across multiple tools. This can make it difficult to maintain a unified view of priorities, notes and progress. NOVA AI addresses this fragmentation by providing a single interface for core personal organization workflows.

## 3. Objectives
- Build a centralized productivity dashboard.
- Allow users to create, complete and delete tasks.
- Store short notes in one workspace.
- Provide a command-based assistant for common actions.
- Show task completion statistics.
- Establish a modular architecture that can be extended with AI services.

## 4. Proposed System
The frontend communicates with a REST API. The backend validates requests and stores task and note data in a local JSON file. The assistant endpoint interprets a small set of commands and can create tasks or summarize task status. This local assistant is intentionally deterministic in the starter version.

## 5. Modules
### 5.1 Dashboard
Displays total tasks, pending tasks, completed tasks and completion percentage.

### 5.2 Task Manager
Supports task creation, priority selection, completion toggling and deletion.

### 5.3 Notes
Allows users to save and remove titled notes.

### 5.4 NOVA Assistant
Supports commands such as adding a task, generating a simple plan from pending tasks and checking task counts.

### 5.5 Voice Input
Uses browser speech recognition when supported by the browser. The recognized text is inserted into the assistant input for user review.

## 6. Technology Stack
- React.js and Vite: frontend
- CSS: responsive visual design
- Node.js and Express: backend REST API
- JSON file: starter persistence layer
- Browser Speech Recognition API: optional voice input
- Recharts dependency: reserved for future analytics expansion

## 7. System Architecture
User → React UI → Express REST API → JSON data store.
The assistant UI sends user text to `/api/assistant`; the backend interprets supported commands and returns a response.

## 8. API Endpoints
- `GET /api/health`: backend health check
- `GET /api/tasks`: list tasks
- `POST /api/tasks`: create task
- `PATCH /api/tasks/:id`: update task completion/title/priority
- `DELETE /api/tasks/:id`: delete task
- `GET /api/notes`: list notes
- `POST /api/notes`: create note
- `DELETE /api/notes/:id`: delete note
- `POST /api/assistant`: process a local assistant command

## 9. Installation and Execution
Requirements: Node.js 18+ and npm.
From the root project folder:
1. Run `npm install`.
2. Run `npm run install:all`.
3. Run `npm run dev`.
4. Open `http://localhost:5173`.
The backend runs on port 5000.

## 10. Testing Checklist
- Confirm `/api/health` returns status `ok`.
- Add a task and verify it appears in the task list.
- Mark a task complete and verify dashboard statistics update.
- Delete a task and verify it disappears.
- Save a note and verify it remains after refreshing the page.
- Ask NOVA to add a task using `add task Test assistant`.
- Ask NOVA to `plan my day`.
- Test voice input in a supported browser with microphone permission.

## 11. Limitations
- The starter assistant recognizes a limited set of commands and is not a general-purpose AI model.
- JSON-file persistence is intended for local development and single-user demonstrations.
- There is no login or multi-user access control.
- Browser voice recognition support varies.
- Reminders are stored as task metadata only; push notifications and background scheduling are not implemented.

## 12. Future Enhancements
- Integrate a server-side LLM provider using environment variables.
- Add MongoDB and user authentication.
- Implement recurring reminders and email/push notifications.
- Add calendar synchronization.
- Add weekly productivity analytics and exportable reports.
- Add unit, API and end-to-end tests.
- Deploy using a managed frontend and backend hosting platform.

## 13. Conclusion
NOVA AI demonstrates how a modular full-stack application can centralize everyday productivity workflows. The MVP provides working task and note management plus a command-based assistant. Its architecture supports progressive enhancement into a more capable AI-powered personal operating system.
