# ExpenseFlow — Smart Expense Management

A full-stack expense management application built with Next.js, MongoDB, and Better Auth. Track, categorize, and analyze your daily and monthly expenses with beautiful insights.

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS, shadcn/ui, Chart.js
- **Backend**: Next.js API Routes, MongoDB
- **Authentication**: Better Auth with email/password
- **State Management**: Zustand

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` with required environment variables:

```
MONGODB_URI=mongodb://localhost:27017/expense-tracker
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Features

- User authentication (signup/login)
- Dashboard with expense/income overview
- Transaction logging with categories
- Monthly analytics and category breakdowns
- Beautiful dark mode glassmorphism UI
