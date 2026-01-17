import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DailyAttendancePage from './pages/DailyAttendancePage';
import FamiliesPage from './pages/FamiliesPage';
import MetricsPage from './pages/MetricsPage';

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
}

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <FamiliesPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/daily-attendance"
        element={
          <PrivateRoute>
            <DailyAttendancePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/families"
        element={
          <PrivateRoute>
            <FamiliesPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/metrics"
        element={
          <PrivateRoute>
            <MetricsPage />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
