# TaskAI — AI-Powered Task Manager

A full-stack productivity application with AI-powered task analysis, priority suggestions, and daily planning.

## Tech Stack
- **Frontend**: React.js, Vite, React Router
- **Backend**: Node.js, Express.js, REST API
- **Database**: MongoDB Atlas
- **AI**: Anthropic Claude API
- **Auth**: JWT (JSON Web Tokens)
- **Deployment**: Render (backend) + Vercel (frontend)

## Features
- User registration & login with JWT authentication
- Full CRUD task management (Create, Read, Update, Delete)
- Filter tasks by status, priority, and search
- **AI Task Analysis** — get priority suggestions, subtask breakdowns, and time estimates
- **AI Daily Planner** — generate an optimized daily schedule from your tasks
- Task tags, due dates, overdue detection
- Dashboard with live stats (total, completed, in-progress, urgent)
- Responsive dark-themed UI

## Local Setup

### Prerequisites
- Node.js v18+
- A MongoDB Atlas account (free) — mongodb.com/atlas
- An Anthropic API key — console.anthropic.com

### Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Fill in your values in .env
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm run dev
```

Open http://localhost:3000

## Deployment

### Backend → Render (free)
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect your GitHub repo, select the `server` folder as root
4. Build command: `npm install`
5. Start command: `node index.js`
6. Add environment variables from `.env`

### Frontend → Vercel (free)
1. Go to vercel.com → New Project
2. Import your GitHub repo, select the `client` folder as root
3. Add environment variable: `VITE_API_URL` = your Render backend URL
4. Deploy

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| GET | /api/tasks | Get all tasks (with filters) |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/tasks/meta/stats | Get task statistics |
| POST | /api/ai/suggest | AI task analysis |
| POST | /api/ai/daily-plan | AI daily planner |
