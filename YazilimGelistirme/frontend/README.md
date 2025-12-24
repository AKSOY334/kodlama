# TaskApp Frontend 🚀

Modern Task Management Web Application built with Next.js 16, React 19, TypeScript, and TailwindCSS.

## ✨ Features

- 🔐 User authentication (login/register)
- 📝 Create, edit, delete tasks
- 🏷️ Categorize tasks (Work, Personal, Shopping, Health, Education, Other)
- 🎯 Task status management (Pending, In Progress, Completed)
- 📅 Due date and time tracking
- 🔍 Filter by status and category
- 🔎 Search tasks
- 📊 Statistics with charts (Recharts)
- 🎨 Color-coded task cards
- ⚠️ Visual warnings for overdue/upcoming tasks
- 📱 Fully responsive design

## 🚀 Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Make sure backend is running on port 3001**

3. **Start development server:**
```bash
npm run dev
```

4. **Open [http://localhost:3000](http://localhost:3000)**

## 📁 Project Structure

```
frontend/
├── app/              # Pages (Next.js App Router)
│   ├── dashboard/   # Main dashboard
│   ├── login/       # Login page
│   ├── register/    # Register page
│   ├── statistics/  # Statistics page
│   └── tasks/       # Task pages
├── components/       # Reusable components
├── contexts/        # React Context (Auth)
├── lib/             # API, types, utilities
└── public/          # Static files
```

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript
- **Styling:** TailwindCSS 4
- **HTTP Client:** Axios
- **Charts:** Recharts
- **Notifications:** React Hot Toast

## 📱 Pages

- `/` - Home (redirects to dashboard or login)
- `/login` - User login
- `/register` - User registration
- `/dashboard` - Task list with filtering
- `/tasks/new` - Create new task
- `/tasks/[id]` - Edit task
- `/statistics` - Task statistics and charts

## 🎨 Color Coding

**Task Status:**
- 🔵 In Progress - Blue
- ⚪ Pending - Gray
- 🟢 Completed - Green

**Task Categories:**
- 🟣 Work - Purple
- 🌸 Personal - Pink
- 🟠 Shopping - Orange
- 🔴 Health - Red
- 🔵 Education - Indigo
- ⚪ Other - Gray

**Warnings:**
- 🔴 Overdue tasks - Red border
- 🟡 Due soon (within 24h) - Yellow border
- 🟢 Completed tasks - Green background

## 📡 API Integration

Backend API: `http://localhost:3001/api`

Endpoints:
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /tasks` - Get all tasks
- `POST /tasks` - Create task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `GET /tasks/stats` - Get statistics

## 🔒 Security

- JWT-based authentication
- Protected routes
- Automatic token management
- Auto logout on token expiration

## 📦 Build for Production

```bash
npm run build
npm start
```

## 📚 Documentation

For detailed documentation, see [README_DETAIL.md](./README_DETAIL.md)

## 👨‍💻 Developer

ChronoPunk - KOU Software Community
