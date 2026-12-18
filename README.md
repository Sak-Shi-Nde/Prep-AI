# PrepAI — AI Interview Strategy & Preparation Platform

PrepAI is a full-stack MERN + Google Gemini AI career preparation platform designed to help students and developers prepare for technical and HR interviews.

## Features

- **Student Dashboard:** Tracks interview sessions, ATS readiness, job match scores, and preparation progress stored in MongoDB.
- **AI Resume Analyzer:** Parses PDF and DOCX resumes (`pdf-parse`, `mammoth`), evaluates ATS compatibility, rewrites bullet points, displays a structured single-column ATS resume view, and exports an in-memory PDF (`pdfkit`).
- **Job Description Matcher:** Compares uploaded resumes or candidate profiles against target job descriptions to highlight matched, partially matched, and missing skills.
- **AI Interview Prep Q&A:** Generates tailored technical, behavioral, HR, project, and coding questions with answer evaluation.
- **Interactive AI Mock Interview:** Turn-by-turn mock interview sessions with browser Speech-to-Text (`SpeechRecognition`), multi-criteria scoring (technical, communication, clarity, relevance), and a final performance report.
- **Personalized Learning Roadmap & History:** Day-by-day preparation tasks with completion tracking and persistent activity records.
- **Authentication & Profile Management:** JWT + HttpOnly cookie authentication with bcrypt password hashing and student profile management.

## Tech Stack

- **Frontend:** React 19, Vite, React Router, SCSS, Axios, Lucide Icons
- **Backend:** Node.js, Express 5, Mongoose (MongoDB), Multer, PDFKit, `pdf-parse`, `mammoth`
- **AI Integration:** Google Gemini (`@google/genai`)

## Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd YT-GENAI
```

### 2. Install dependencies
```bash
npm install
npm --prefix Backend install
npm --prefix Frontend install
```

### 3. Configure environment variables
Create `Backend/.env` based on `Backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
JWT_SECRET=your_jwt_secret
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

### 4. Run the application
Start the backend (port `5000`) and frontend (port `5173`) in separate terminals:
```bash
npm run dev:backend
npm run dev:frontend
```
