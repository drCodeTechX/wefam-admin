# CU Family Management System - Admin Dashboard

React web application for administrators to manage families and view analytics.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Update API URL in `src/services/api.js` if needed:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

4. Build for production:
```bash
npm run build
```

## Default Admin Credentials

Username: `admin`
Password: `admin123`

(Set in backend `.env` file)

## Features

- Admin authentication
- Dashboard with statistics and charts
- Family management (Create, Update, Delete, Activate/Deactivate)
- Family rankings by attendance performance
- Attendance analytics
- Permission management for families

## Tech Stack

- React 18
- Vite
- React Router
- Tailwind CSS
- shadcn/ui components
- Recharts for analytics
- Axios for API calls

## Project Structure

```
src/
├── components/      # Reusable components
│   ├── ui/         # shadcn/ui components
│   ├── Layout.jsx
│   └── CreateFamilyModal.jsx
├── pages/          # Page components
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── FamiliesPage.jsx
│   └── RankingsPage.jsx
├── context/        # React Context
├── services/       # API services
├── lib/           # Utilities
└── App.jsx        # Main app component
```

## Colors

- Primary: Red (#DC2626)
- Secondary: Blue (#2563EB)
- Background: White
- Text: Black/Gray
