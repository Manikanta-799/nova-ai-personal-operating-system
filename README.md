<<<<<<< HEAD
# NOVA AI — Personal Life Operating System

A full-stack productivity workspace for tasks, notes, daily progress and a command-based personal assistant.

## Features
- Dashboard with task statistics and completion progress
- Create, complete and delete tasks
- Save and delete notes
- Local assistant commands:
  - `add task Finish DBMS assignment`
  - `remind me to Submit the project`
  - `plan my day`
  - `how many tasks do I have?`
- Browser voice input (Chrome recommended)
- JSON-file persistence; no database setup or API key required

## Requirements
- Node.js 18 or newer
- npm
- Internet connection for first-time dependency installation and Google Fonts

## Run on Windows
1. Extract the ZIP.
2. Open the `NOVA_AI` folder in VS Code.
3. Open the VS Code terminal.
4. Run:
   ```bash
   npm install
   npm run install:all
   npm run dev
   ```
5. Open `http://localhost:5173`.

Backend API: `http://localhost:5000/api/health`

## Run in two terminals (alternative)
Terminal 1:
```bash
cd server
npm install
npm run dev
```
Terminal 2:
```bash
cd client
npm install
npm run dev
```

## Project structure
```text
NOVA_AI/
  client/       React + Vite frontend
  server/       Express REST API and JSON persistence
  README.md
  package.json
```

## Important notes
- This is a functional starter/MVP, not a production-ready multi-user service.
- Data is stored locally in `server/data.json`. Back up this file before deleting or resetting project data.
- The assistant currently uses deterministic local command handling. It does not claim to be a general-purpose LLM.
- For production, add authentication, input validation, rate limiting, database backups, tests, and a secure AI-provider integration. Never put private API keys in frontend code.
- Voice input depends on browser support and microphone permission.

## Suggested next milestones
1. Add user authentication.
2. Replace JSON storage with MongoDB.
3. Add calendar-based reminders and notification delivery.
4. Connect a server-side LLM API for natural-language planning.
5. Add automated tests and deploy the frontend/backend.
=======
# nova-ai-personal-operating-system
An AI-powered personal productivity platform for task management, smart planning, notes, voice interaction and productivity analytics.
>>>>>>> b972a1c94164518a899974422aee346aef303cfe
