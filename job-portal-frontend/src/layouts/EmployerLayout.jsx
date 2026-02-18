import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const EmployerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">🏢</div>
          <div>
            <div className="sidebar-brand">JobPortal</div>
            <div className="sidebar-role">Employer</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Overview</div>
          <NavLink
            to="/employer/dashboard"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="icon">📊</span>
            Dashboard
          </NavLink>

          <div className="sidebar-section-title">Recruitment</div>
          <NavLink
            to="/employer/company"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="icon">🏢</span>
            Company Profile
          </NavLink>

          <NavLink
            to="/employer/jobs"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="icon">💼</span>
            Manage Jobs
          </NavLink>

          <NavLink
            to="/employer/applicants"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="icon">📄</span>
            Applicants
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="sidebar-logout">
            <span className="icon">🚪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="layout-main">
        <header className="topbar">
          <h2 className="topbar-title">Employer Portal</h2>
          <div className="topbar-user">
            <div className="topbar-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="topbar-name">{user?.name}</div>
              <div className="topbar-role-badge">{user?.role}</div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EmployerLayout;
