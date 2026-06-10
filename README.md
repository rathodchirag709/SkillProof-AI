# SkillProof AI

SkillProof AI is a student proof-of-skill platform built with a plain HTML, CSS, and JavaScript frontend and a Node.js, Express.js, and MongoDB backend.

## Features

- JWT authentication with student and recruiter roles
- Student dashboard for skills, projects, certificates, resumes, and profile data
- Public student profile
- Recruiter dashboard with candidate search, filters, saved profiles, and comparison
- Gemini AI integration for resume analysis, skill-gap suggestions, and recruiter summaries
- Responsive multi-page frontend with feature-wise CSS and JavaScript files

## Tech Stack

Frontend:

```text
HTML
CSS
JavaScript
```

Backend:

```text
Node.js
Express.js
MongoDB
Mongoose
JWT
Gemini API
```

## Project Structure

```text
SkillProof/
  frontend/
    index.html
    script.js
    pages/
    sections/
    css/
    js/
  backend/
    server.js
    package.json
    .env.example
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
```

## Setup

Install backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillproof
JWT_SECRET=change_this_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash-lite
```

Start backend:

```bash
cd backend
npm run dev
```

Start frontend:

```bash
cd frontend
python -m http.server 5500 --bind 127.0.0.1
```

Open:

```text
Frontend: http://127.0.0.1:5500
Backend:  http://127.0.0.1:5000/api/health
```

## Frontend Pages

Landing:

```text
frontend/index.html
```

Auth:

```text
frontend/pages/login.html
frontend/pages/register.html
```

Student:

```text
frontend/pages/student-dashboard.html
frontend/pages/dashboard-skills.html
frontend/pages/dashboard-projects.html
frontend/pages/dashboard-activity.html
frontend/pages/certificates.html
frontend/pages/ai-suggestions.html
frontend/pages/public-profile.html
frontend/pages/edit-profile.html
frontend/pages/add-skill.html
frontend/pages/add-project.html
frontend/pages/upload-resume.html
```

Recruiter:

```text
frontend/pages/recruiter-dashboard.html
frontend/pages/recruiter-saved.html
frontend/pages/recruiter-compare.html
```

## Frontend Notes

- Landing page sections live in `frontend/sections/`.
- Shared and feature-specific styles live in `frontend/css/`.
- Feature-specific JavaScript files live in `frontend/js/`.
- Student pages use `data-required-role="student"` with `js/dashboard-auth.js`.
- Recruiter pages use `data-required-role="recruiter"` with `js/recruiter-auth.js`.
- The frontend should be served with a local server because sections are loaded using `fetch()`.

## API Routes

```text
GET    /
GET    /api/health
POST   /api/auth/register
POST   /api/auth/login
GET    /api/users/me
PATCH  /api/users/me
POST   /api/projects
GET    /api/projects/my
GET    /api/projects/:id
DELETE /api/projects/:id
POST   /api/skills
GET    /api/skills/my
DELETE /api/skills/:id
POST   /api/certificates
GET    /api/certificates/my
GET    /api/certificates/:id
DELETE /api/certificates/:id
POST   /api/resumes
GET    /api/resumes/my
DELETE /api/resumes/:id
POST   /api/ai/resume-analysis
POST   /api/ai/skill-gap
POST   /api/ai/recruiter-summary
GET    /api/recruiter/candidates
GET    /api/recruiter/candidates/:id
```

## Demo Flow

```text
Register as student -> student dashboard
Add skill/project/certificate/resume
Open AI Suggestions -> Gemini AI response
Register as recruiter -> recruiter dashboard
Search candidates -> save/compare -> open public profile
```

## Important

Do not commit `backend/.env`. It contains API keys and secrets. Use `backend/.env.example` as the public template.
