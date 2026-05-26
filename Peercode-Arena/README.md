# 🚀 CodeArena — LeetCode-style Coding Platform

A fully functional LeetCode-like platform built with **MongoDB, Express, React, Node.js** (MERN stack) in pure JavaScript.

![CodeArena](https://img.shields.io/badge/Stack-MERN-00d4aa?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

---

## ✨ Features

- **50 preloaded Easy problems** (Arrays, Strings, DP, Bit Manipulation, etc.)
- **Monaco Code Editor** (same as VS Code) with JavaScript/Python support
- **Live code execution** using Node.js `vm` sandbox
- **Run** (sample test cases) & **Submit** (all test cases)
- **User auth** — Register/Login with JWT
- **Submission history** per problem + global
- **Profile page** with stats, progress ring, solved problems
- **Dark theme** — #0a0a0a bg, #00d4aa teal accents, #1976d2 blue

---

## 📁 Folder Structure

```
leetcode-platform/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Problem.js
│   │   └── Submission.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── problems.js
│   │   ├── submissions.js
│   │   └── users.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── evaluator.js
│   ├── scripts/
│   │   └── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── Sidebar.js
    │   │   ├── CodeEditor.js
    │   │   ├── TestResults.js
    │   │   └── ProblemDescription.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── ProblemPage.js
    │   │   ├── Profile.js
    │   │   ├── Login.js
    │   │   └── Register.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## 🛠️ Setup & Run

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/leetcode_platform
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

### 3. Seed the Database (50 Problems)

```bash
cd backend
npm run seed
# ✅ Inserted 50 problems
```

### 4. Start Backend

```bash
cd backend
npm run dev     # Development (with nodemon)
# or
npm start       # Production
```

Backend runs at: `http://localhost:5000`

### 5. Start Frontend

```bash
cd frontend
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register user |
| POST | `/api/auth/login` | ❌ | Login + get JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/problems` | ❌ | List problems (filter by difficulty) |
| GET | `/api/problems/:slug` | ❌ | Get problem details |
| POST | `/api/submissions/run` | ✅ | Run code (sample cases) |
| POST | `/api/submissions/submit` | ✅ | Submit code (all cases) |
| GET | `/api/submissions/my` | ✅ | My submissions |
| GET | `/api/submissions/problem/:id` | ✅ | Submissions for a problem |
| GET | `/api/users/profile` | ✅ | Profile + stats |

---

## 🚀 Deploy

### Backend → Render.com
1. Create new Web Service
2. Set Build Command: `npm install`
3. Set Start Command: `npm start`
4. Add environment variables from `.env`

### Frontend → Vercel
1. Import frontend folder
2. Set `REACT_APP_API_URL` to your Render backend URL
3. Deploy!

### MongoDB → Atlas
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Replace `MONGO_URI` in backend `.env`

---

## 🧪 Code Evaluator

The sandbox uses Node.js built-in `vm` module:
- Executes user JS code in an isolated context
- 5-second timeout per test case
- Simulates `console.log` capture
- Auto-detects function name from code
- Compares JSON-normalized output to expected

**Note:** Python execution is not supported in the sandbox (requires a Python runtime). JavaScript only for now.

---

## 📝 Example Problem Solutions

**Two Sum:**
```javascript
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) return [map.get(complement), i];
    map.set(nums[i], i);
  }
}
```

**Climbing Stairs:**
```javascript
function climbStairs(n) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  return b;
}
```

---

## 🎨 Color Scheme

| Variable | Hex | Usage |
|----------|-----|-------|
| `--bg-primary` | `#0a0a0a` | Page background |
| `--bg-secondary` | `#111111` | Cards, navbar |
| `--accent-teal` | `#00d4aa` | Primary CTA, Easy |
| `--accent-blue` | `#1976d2` | Secondary buttons |
| `--easy` | `#00d4aa` | Easy difficulty |
| `--medium` | `#ffa116` | Medium difficulty |
| `--hard` | `#ef4743` | Hard difficulty |

---

MIT License — Built for portfolio & interview demos
