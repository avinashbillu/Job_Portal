import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import seekerApi from '../../services/seekerApi';

const SeekerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    applications: 0,
    saved: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch applications count
        const appRes = await seekerApi.getApplications(0, 1);
        const savedRes = await seekerApi.getSavedJobs();
        
        const appData = appRes.data?.data || appRes.data || appRes;
        const savedData = savedRes.data?.data || savedRes.data || savedRes;

        setStats({
          applications: appData.totalElements || 0,
          saved: savedData.length || 0,
        });
      } catch (err) {
        console.error('Failed to load stats', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Find your dream job today.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">📝</div>
          <div className="stat-info">
            <h3>{stats.applications}</h3>
            <p>Applied Jobs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">❤️</div>
          <div className="stat-info">
            <h3>{stats.saved}</h3>
            <p>Saved Jobs</p>
          </div>
        </div>
      </div>

       <div className="card">
        <div className="card-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/seeker/jobs" className="btn btn-primary">
              🔍 Search Jobs
            </Link>
            <Link to="/seeker/applications" className="btn btn-outline">
              📄 Track Applications
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeekerDashboard;
