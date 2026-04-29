import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { lazy, Suspense } from 'react';

// Eagerly loaded (small, always needed)
import Login from './auth/Login';
import Register from './auth/Register';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Lazy loaded (large, role-specific)
const AdminRoutes = lazy(() => import('./routes/AdminRoutes'));
const EmployerRoutes = lazy(() => import('./routes/EmployerRoutes'));
const SeekerRoutes = lazy(() => import('./routes/SeekerRoutes'));

function LoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      color: '#6366f1',
      fontSize: '1.1rem',
      fontWeight: 500,
    }}>
      Loading…
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Role Based Routes (lazy loaded) */}
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="/employer/*" element={<EmployerRoutes />} />
            <Route path="/seeker/*" element={<SeekerRoutes />} />

            {/* Root Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* 404 Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
