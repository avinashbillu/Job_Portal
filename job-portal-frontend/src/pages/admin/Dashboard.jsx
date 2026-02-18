import { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEmployers: 0,
    totalJobs: 0,
    totalApplications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await adminApi.getDashboard();
        setStats(response.data || response); // Handle if response is directly data or axios wrapper
      } catch (err) {
        setError('Failed to load dashboard statistics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="spinner"></div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of system activity and performance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div className="stat-info">
            <h3>{stats.totalUsers || 0}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">🏢</div>
          <div className="stat-info">
            <h3>{stats.activeEmployers || 0}</h3>
            <p>Active Employers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">💼</div>
          <div className="stat-info">
            <h3>{stats.totalJobs || 0}</h3>
            <p>Active Jobs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">📄</div>
          <div className="stat-info">
            <h3>{stats.totalApplications || 0}</h3>
            <p>Total Applications</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
