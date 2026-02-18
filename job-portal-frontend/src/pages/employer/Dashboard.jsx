import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import employerApi from '../../services/employerApi';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalJobsPosted: 0,
    activeJobs: 0,
    totalApplicants: 0,
    shortlistedCandidates: 0,
    hiredCandidates: 0,
    companyName: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await employerApi.getDashboard();
        const data = response.data || response;
        setStats((prev) => ({ ...prev, ...data }));
      } catch (err) {
        setError('Failed to load dashboard statistics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <div className="spinner"></div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.name}!</h1>
        <p>Manage your company profile, post jobs, and find the best talent.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🏢</div>
          <div className="stat-info">
            <h3>{stats.companyName || 'Company'}</h3>
            <p>Profile</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon indigo">📋</div>
          <div className="stat-info">
            <h3>{stats.totalJobsPosted}</h3>
            <p>Total Jobs Posted</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">💼</div>
          <div className="stat-info">
            <h3>{stats.activeJobs}</h3>
            <p>Active Postings</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">👥</div>
          <div className="stat-info">
            <h3>{stats.totalApplicants}</h3>
            <p>Total Candidates</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">⭐</div>
          <div className="stat-info">
            <h3>{stats.shortlistedCandidates}</h3>
            <p>Shortlisted</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon teal">✅</div>
          <div className="stat-info">
            <h3>{stats.hiredCandidates}</h3>
            <p>Hired</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/employer/company" className="btn btn-outline">
              🏢 Update Company Profile
            </Link>
            <Link to="/employer/jobs" className="btn btn-primary">
              💼 Post a New Job
            </Link>
            <Link to="/employer/applicants" className="btn btn-outline">
              📄 View Applicants
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
