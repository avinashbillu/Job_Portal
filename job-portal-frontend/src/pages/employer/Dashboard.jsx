import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import employerApi from "../../services/employerApi";
import AnimatedNumber from "../../components/AnimatedNumber";

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await employerApi.getDashboard();
        const data = response.data?.data; // ✅ FIXED
        setStats(data);
      } catch (err) {
        setError("Failed to load dashboard statistics.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading)
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    );
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.name} 👋</h1>
        <p>Manage jobs, applicants and company performance.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🏢</div>
          <div className="stat-info">
            <h3>{stats?.companyName}</h3>
            <p>Company</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info">
            <h3>
              <AnimatedNumber value={stats?.totalJobsPosted || 0} />
            </h3>
            <p>Total Jobs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">💼</div>
          <div className="stat-info">
            <h3>
              <AnimatedNumber value={stats?.activeJobs || 0} />
            </h3>
            <p>Active Jobs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">👥</div>
          <div className="stat-info">
            <h3>
              <AnimatedNumber value={stats?.totalApplicants || 0} />
            </h3>
            <p>Total Applicants</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">⭐</div>
          <div className="stat-info">
            <h3>
              <AnimatedNumber value={stats?.shortlistedCandidates || 0} />
            </h3>
            <p>Shortlisted</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>
              <AnimatedNumber value={stats?.hiredCandidates || 0} />
            </h3>
            <p>Hired</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Quick Actions</h2>
        </div>
        <div
          className="card-body"
          style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}
        >
          <Link to="/employer/company" className="btn btn-outline">
            🏢 Company Profile
          </Link>
          <Link to="/employer/jobs" className="btn btn-primary">
            💼 Post New Job
          </Link>
          <Link to="/employer/applicants" className="btn btn-outline">
            📄 View Applicants
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
