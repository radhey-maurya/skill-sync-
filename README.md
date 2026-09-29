# SkillSync — AI-Powered Career & Skill-Gap Platform

> **“SkillSync doesn't just show you the skills you are missing. It helps you learn them.”**
>
> **Product Journey:** *Discover &rarr; Analyze &rarr; Learn &rarr; Practice &rarr; Track &rarr; Apply*

SkillSync is a modern, responsive, full-stack career platform that guides users along an end-to-end journey:
**Resume &rarr; Skill Analysis &rarr; Job Matching &rarr; Skill Gap &rarr; Learning Roadmap &rarr; Courses &rarr; YouTube Videos &rarr; YouTube Extension &rarr; Skill Progress &rarr; Re-Analysis &rarr; Jobs &rarr; Applications**.

---

## 🌟 Key Features

1. **Factual Resume Extraction (PDF/DOCX/TXT)**
   - Upload, preview, replace, or delete your resume.
   - Extracts detected skills (e.g. Python, SQL, Pandas, Git, Excel), degrees, experience, projects, and certifications.
   - Strictly extracts information present in the file without inventing details.

2. **Skill Matching & Gap Engine**
   - Compares existing user skills with required job qualifications.
   - Mathematical formula: $\text{Skill Match} = \frac{\text{Matched Required Skills}}{\text{Total Required Skills}} \times 100\%$.
   - **Green** indicator for *Skills You Have* (✓ Matched Skills).
   - **Amber/Orange** indicator for *Skills You Need to Learn* (! Skill Gaps).
   - Detailed missing skill breakdown: Current level, required level, importance, duration, and recommended topics.

3. **Personalized Learning Roadmaps**
   - Automatically synthesized from the user's actual Skill Gap.
   - Configurable study paces: **1 Week, 2 Weeks, 1 Month, 3 Months, 6 Months**.
   - Weekly milestones and daily tasks (*Learn, Watch, Practice, Status*).
   - Interactive task completion checkboxes that dynamically update overall learning progress.

4. **Curated Course Recommendations**
   - 11 technical categories: *Python, SQL, Data Science, Data Analytics, Machine Learning, AI, Data Engineering, DSA, Cloud, Git/GitHub, Web Development*.
   - Filter by skill, category, and experience level.
   - Dynamic badges highlighting courses matching user's missing skills.

5. **Integrated YouTube Learning System**
   - Connected directly to missing skills: `Job → Skill Gap → Missing Skill → Topic → YouTube Video`.
   - Sections: *Recommended for Skill Gaps, Continue Learning, Saved Videos, Completed*.
   - In-app embedded YouTube video player modal so users learn without context switching.
   - Actions: Watch, Bookmark, Add to Roadmap, Mark Complete.

6. **SkillSync YouTube Browser Extension (Chrome & Edge)**
   - Manifest V3 browser extension located in `extension/`.
   - Detects YouTube watch pages, identifies skills and subtopics from video metadata.
   - Compares video topic against user's active skill gaps.
   - Injects a responsive SkillSync floating panel directly on YouTube to **Add to Roadmap**, **Save Video**, and **Mark Completed**.

7. **Skill Completion & Re-Analysis Engine**
   - Once all topics are completed, the system unlocks **Re-Analyze My Skills**.
   - Re-evaluates matches against actual demonstrated learning without artificial score inflation.

8. **Job Search & Real-Time Match Ratings**
   - Filter by title, location, workplace type (Remote, Hybrid, On-site), and job type.
   - Displays real-time Skill Match percentage directly on job cards.
   - Detailed job modal showing responsibilities, required skills, and matching vs. missing skills.

9. **Job Application Pipeline Tracker**
   - Track application stages: `Saved`, `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`.
   - Update statuses, interview dates, application links, and custom notes.

10. **Admin Console**
    - Role-based access control protecting administrative routes.
    - Manage platform users (search & disable accounts).
    - Manage job openings, skills taxonomy, courses, and YouTube resources with modal forms.
    - Platform-wide application statistics and metrics.

---

## 🛠️ Technology Stack

- **Frontend:** HTML5, CSS3 (Custom Design System, Flexbox, CSS Grid, Responsive Breakpoints), Modern Vanilla JavaScript (Modular ES6+ SPA Architecture).
- **Backend:** Node.js, Express.js, RESTful APIs, Multer, PDF-Parse.
- **Database:** MongoDB, Mongoose ORM, with an automatic persistent local store fallback.
- **Authentication:** JSON Web Tokens (JWT), Bcrypt.js password hashing, Protected Routes, Role-based Access Control (`User`, `Admin`).
- **Browser Extension:** Chrome/Edge Manifest V3, Service Worker Background Script, Content Script DOM Injection, Storage API.

---

## 🎨 Website Color System

- **Navbar:** Clean White (`#ffffff`)
- **Hero Background:** Very light sky blue (`#e0f2fe` &rarr; `#f0f9ff` &rarr; `#ffffff`)
- **Main Buttons:** Deep Blue (`#1e40af`), Hover: Sky Blue (`#38bdf8`)
- **Cards:** White with subtle blue border (`#dbeafe`), soft shadow, rounded corners (`12px`)
- **Skill Match:** Emerald Green (`#10b981` / `#ecfdf5`)
- **Skill Gap:** Amber / Orange (`#f59e0b` / `#fffbeb`)
- **Learning Plan:** Warm Cream (`#fffbeb`) + Royal Blue (`#1d4ed8`)
- **Footer:** Deep Navy (`#0f172a` / `#1e293b`)

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- Optional: [MongoDB](https://www.mongodb.com/) (running locally or MongoDB Atlas URI)

### 1. Installation

```bash
# Clone or navigate to the project directory
cd "c:\Users\Dell\Desktop\skill sync"

# Install dependencies
npm install
```

### 2. Environment Variables Configuration

Copy `.env.example` to `.env` or customize the variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/skillsync
JWT_SECRET=skillsync_super_secret_jwt_key_2026_secure
JWT_EXPIRES_IN=7d

# Demo Credentials
DEMO_USER_EMAIL=demo@skillsync.com
DEMO_USER_PASSWORD=Demo@123
DEMO_ADMIN_EMAIL=admin@skillsync.com
DEMO_ADMIN_PASSWORD=Admin@123

# Optional YouTube Data API v3 Key (if omitted, high-resolution curated educational library is used)
YOUTUBE_API_KEY=
```

### 3. Database Setup & Seeding

The application automatically seeds the database on startup. To run the seed script manually at any time:

```bash
npm run seed
```

> **Note on Resilient Architecture:** If a local MongoDB daemon is not running, SkillSync automatically switches to its built-in persistent local database store in `data/db.json`. All CRUD endpoints, Authentication, Resumes, Roadmaps, YouTube Hub, and Admin functions operate without downtime. When MongoDB is available, Mongoose connects seamlessly.

### 4. Start the Application

```bash
npm start
```

Open your browser and navigate to:
**`http://localhost:5000`**

---

## 🔑 Demo Login Credentials

You can use the **1-Click Quick Demo Login** buttons on the login modal or enter the credentials manually:

| Role | Email | Password | Preloaded Data |
|---|---|---|---|
| **Demo User** | `demo@skillsync.com` | `Demo@123` | Resume, detected skills (Python, SQL, Pandas, Excel, Git), active roadmap, saved videos, and applications |
| **Demo Admin** | `admin@skillsync.com` | `Admin@123` | Full access to Admin Console, user management, job creation, and platform controls |

---

## 🧩 YouTube Browser Extension Setup

SkillSync includes a browser extension located in the `extension/` folder:

1. Open **Google Chrome** or **Microsoft Edge**.
2. Navigate to `chrome://extensions` or `edge://extensions`.
3. Enable **Developer mode** (toggle switch in the top-right corner).
4. Click **Load unpacked**.
5. Select the `extension/` directory inside your SkillSync project folder.
6. Click the SkillSync icon in your browser toolbar and click **Connect Account** (or enter demo credentials).
7. Open any YouTube tutorial (e.g., *Complete SQL JOIN Tutorial* or *Power BI DAX Tutorial*).
8. The **SkillSync Learning panel** will appear on the video page, showing:
   - Detected Skill & Topic
   - Direct connection to your active skill gaps
   - **+ Add to Roadmap**, **Bookmark Video**, and **✓ Mark Complete** buttons that sync with your web dashboard.

---

## 📡 REST API Documentation

### Authentication
- `POST /api/auth/register` — Create a new user account
- `POST /api/auth/login` — Sign in and obtain JWT
- `POST /api/auth/logout` — Invalidate session
- `GET /api/auth/me` — Verify token and get current user

### Profile & Resume
- `GET /api/users/profile` — Fetch user profile
- `PUT /api/users/profile` — Update career goal, college, skills, etc.
- `POST /api/resume/upload` — Upload PDF/DOCX/TXT and extract factual skills
- `GET /api/resume` — Get active resume and extracted metadata
- `DELETE /api/resume` — Remove uploaded resume

### Skill Analysis & Gap Engine
- `POST /api/skill-analysis` — Compare user skills with selected job
- `GET /api/skill-analysis/:jobId` — Get skill match & gap breakdown for a job
- `POST /api/skill-analysis/re-analyze` — Recalculate skill match based on completed learning

### Learning Plan & Roadmaps
- `POST /api/learning-plan` — Generate personalized weekly/daily plan from skill gaps
- `GET /api/learning-plan` — Fetch user's active roadmap
- `PUT /api/learning-progress` — Toggle task/topic completion and update percentage
- `POST /api/learning-plan/add-video` — Attach YouTube video to roadmap topic

### YouTube Learning
- `GET /api/youtube/search` — Search educational videos by skill/topic
- `GET /api/youtube/recommendations` — Fetch videos matching active skill gaps
- `GET /api/youtube/saved` — Get saved, in-progress, and completed videos
- `POST /api/youtube/save` — Bookmark video
- `PUT /api/youtube/:id/progress` — Update video status (`Started` | `Completed`)
- `POST /api/youtube/detect` — Extension API to detect skill from video title/metadata

### Jobs & Applications
- `GET /api/jobs` — Search jobs with real-time match percentages
- `GET /api/jobs/:id` — View job details, matching vs. missing skills
- `POST /api/jobs/:id/save` — Bookmark a job
- `DELETE /api/jobs/:id/save` — Remove saved job
- `GET /api/applications` — List tracked applications
- `POST /api/applications` — Track new job application
- `PUT /api/applications/:id` — Update status, interview date, or notes
- `DELETE /api/applications/:id` — Remove tracked application

### Admin Console (Admin Role Required)
- `GET /api/admin/stats` — Platform-level totals
- `GET /api/admin/users` — List and search users
- `PUT /api/admin/users/:id/disable` — Toggle user account status
- `POST /api/admin/jobs` — Create new job listing
- `DELETE /api/admin/jobs/:id` — Delete job listing
- `POST /api/admin/skills` — Add skill to taxonomy
- `DELETE /api/admin/skills/:id` — Delete skill
- `GET /api/admin/applications` — View all user applications

---

## 🔮 Future Improvements

1. **AI Interview Simulator:** Audio/video mock interview generator based on job description and missing skills.
2. **Automated GitHub Project Verification:** Connect to GitHub repositories to verify code demonstrations for required skills.
3. **LinkedIn Learning & Coursera OAuth Integration:** Direct synchronization with verified completion certificates.
4. **Push Notifications:** Reminders for daily roadmap tasks and scheduled interviews.

---

## 📄 License
MIT License. Created for SkillSync.
