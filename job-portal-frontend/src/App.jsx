import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import Login from './auth/Login';
import Register from './auth/Register';
import Unauthorized from './pages/Unauthorized';
import AdminRoutes from './routes/AdminRoutes';
import EmployerRoutes from './routes/EmployerRoutes';
import SeekerRoutes from './routes/SeekerRoutes';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Role Based Routes */}
          {/* Note: In v6/v7 wildcard matching for nested routes via <Route path="/admin/*" ... /> is common for sub-routing */}
          <Route path="/admin/*" element={<AdminRoutes />} />
          <Route path="/employer/*" element={<EmployerRoutes />} />
          <Route path="/seeker/*" element={<SeekerRoutes />} />

          {/* Root Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
