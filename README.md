# CareerCraft AI


CareerCraft AI is an AI-powered resume builder that helps users create professional, job-specific resumes and cover letters using artificial intelligence.

# Key Features

### AI Resume Builder

  - Generate professional resumes using AI.

  - Create resumes based on personal information, skills, and work experience.

  - Customize and manage multiple resumes.

  - Choose from professional resume templates.

  - Export resumes in PDF and DOCX formats.

### AI Cover Letter Generator

  - Generate personalized cover letters.

  - Customize cover letters based on job descriptions.

  - Create professional application letters.

  - Save and manage previously generated cover letters.

### ATS Resume Analyzer

  - Analyze resumes against job descriptions.

  - Evaluate keyword matching.

  - Identify missing skills and keywords.

  - Provide suggestions to improve resume quality.

  - Generate an estimated ATS compatibility score.

### Job Application Tracker

 - Save job opportunities.

 - Track application progress.

 - Manage application statuses.

 - Keep your job search organized.

### AI Career Assistant

 - Get AI-powered career guidance.

 - Receive job-search recommendations.

 - Prepare for job interviews.

 - Get assistance with professional development.

### User Dashboard

 - Manage personal profile information.

 - Store education and work experience.

 - Manage skills and projects.

 - Access saved resumes and cover letters.

 - View career-related activities.

### Authentication & Security

 - User registration and login.

 - Secure authentication using JWT.

 - HTTP-only authentication cookies.

 - Access and refresh token management.

 - Protected routes and user-specific data.

<!-- ## Project Goal -->
<!-- 
The main goal of CareerCraft AI is to simplify and improve the job application process by helping users create professional, personalized, and ATS-friendly resumes using artificial intelligence. -->

<!-- Many job seekers struggle to write effective resumes, highlight their skills, describe their work experience, and customize their applications for different job opportunities. CareerCraft AI aims to solve these challenges by providing an intelligent platform that makes resume creation easier, faster, and more effective. -->

<!-- Users can create a personal profile containing their education, work experience, technical skills, projects, and certifications. Instead of entering the same information repeatedly, they can save their information once and reuse it to generate multiple tailored resumes for different job opportunities. -->
<!-- 
By analyzing job descriptions, the AI system helps users identify important requirements, match relevant skills, improve resume content, and generate customized cover letters. -->


## Tech Stack

| Layer      | Technology                                       |
|------------|--------------------------------------------------|
| Frontend   | React 18, Vite 5, Tailwind CSS 3, React Router 6 |
| Backend    | Node.js, Express 4, Prisma ORM, PostgreSQL        |
| Auth       | JWT (HTTP-only cookies), bcryptjs                 |
| AI         | Groq API (Phase 4+)                               |
| Exports    | Puppeteer (PDF), docx package (DOCX) (Phase 7+)  |
| Testing    | Jest + Supertest (backend), Vitest (frontend)     |


<!-- ## Tech Stack

**Frontend**
- React
- Tailwind CSS
- Vite

**Backend**
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT Authentication

**AI Integration**
- Groq API -->

## Prerequisites

Make sure you have these installed before starting:

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/download/) v14 or higher
- npm v9 or higher

---

## Project Structure

```text
careercraft-ai/
├── client/          # Frontend application
├── server/          # Backend API
│   ├── prisma/      # Database schema and migrations
│   ├── src/         # Backend source code
│   └── .env         # Environment variables
└── README.md
```


## Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd AI-resume-builder
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the server folder.

```env

# =============================================================
# CareerCraft AI - Server Environment Variables
# Copy this file to .env and fill in your values
# =============================================================

# Server
NODE_ENV=development
PORT=5000

# PostgreSQL Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/careercraft_ai?schema=public"

# JWT Secrets (use long, random strings - minimum 64 characters)
JWT_ACCESS_SECRET=your_jwt_access_secret_here_minimum_64_characters_long_random_string
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here_minimum_64_characters_long_random_string

# JWT Expiry
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cookie
COOKIE_SECRET=your_cookie_secret_here

# CORS - Frontend origin
CLIENT_URL=http://localhost:5173

# Groq AI (added in Phase 4)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Email (for password reset / verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password_here
EMAIL_FROM=noreply@careercraft.ai

# App
APP_NAME=CareerCraft AI
APP_URL=http://localhost:5000

# AI Usage Limits (free tier)
FREE_AI_RESUME_LIMIT=5
FREE_AI_COVER_LETTER_LIMIT=3
FREE_AI_ATS_LIMIT=10
FREE_AI_ASSISTANT_LIMIT=50

```

### 4. Set up the database

```bash
npx prisma generate
npx prisma migrate dev
```

### 5. Start the backend

```bash
npm run dev
```

### 6. Start the frontend

Open another terminal:


```bash
cd client
npm install
npm run dev
```



### Key Objectives

- **Simplify Resume Creation:** Help users build professional resumes without requiring advanced writing or design skills.
- **AI-Powered Customization:** Generate job-specific resumes based on users' profiles and job descriptions.
- **ATS Optimization:** Analyze resumes against job descriptions and provide suggestions to improve keyword matching and readability.
- **Cover Letter Generation:** Create personalized cover letters for different companies and job positions.
- **Career Development:** Help users identify missing skills and discover areas where they can improve.
- **Centralized Profile Management:** Allow users to save and manage their personal information, education, experience, projects, and skills in one place.
- **Job Application Tracking:** Help users organize and monitor their job applications and application progress.
- **Easy Document Export:** Allow users to download their completed resumes in PDF and DOCX formats.

### Vision

Our vision is to make professional career-building tools accessible to everyone, especially students, fresh graduates, and job seekers who want to improve their career opportunities.

CareerCraft AI aims to become an intelligent career assistant that supports users throughout their job search journey, from creating their first resume to preparing for interviews and finding better career opportunities.

## Status

🚧 Currently under development.

## Author

Surafel Melliyon




