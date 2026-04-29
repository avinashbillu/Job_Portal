import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import seekerApi from '../../services/seekerApi';
import Pagination from '../../components/Pagination';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const navigate = useNavigate();

  const fetchApplications = async (pageNo = 0) => {
    setLoading(true);
    try {
      const response = await seekerApi.getApplications(pageNo, 10);
      const data = response.data?.data || response.data || response;
      setApplications(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNo);
    } catch (err) {
      console.error('Failed to load applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(0);
  }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await seekerApi.withdrawApplication(id);
      fetchApplications(page);
    } catch (err) {
      alert('Failed to withdraw application');
    }
  };

  if (loading && applications.length === 0) return <div className="spinner"></div>;

  return (
    <div>
      <div className="page-header">
        <h1>My Applications</h1>
        <p>Track the status of your job applications</p>
      </div>

      <div className="table-container">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length > 0 ? (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => navigate(`/seeker/application-tracking/${app.id}`)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          margin: 0,
                          cursor: 'pointer',
                          color: '#4f46e5',
                          fontWeight: 600,
                          textAlign: 'left',
                        }}
                      >
                        {app.jobTitle}
                      </button>
                    </td>
                    <td>{app.companyName}</td>
                    <td>{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <span
                        className={`badge ${
                          app.status === 'OFFERED'
                            ? 'badge-success'
                            : app.status === 'REJECTED'
                              ? 'badge-danger'
                              : app.status === 'SHORTLISTED'
                                ? 'badge-info'
                                : 'badge-warning'
                        }`}
                      >
                        {app.status === 'OFFERED' ? 'ACCEPTED' : app.status === 'APPLIED' ? 'PENDING' : app.status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {app.status === 'APPLIED' && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleWithdraw(app.id)}
                        >
                          Withdraw
                        </button>
                      )}
                      <button
                        className="btn btn-sm"
                        style={{ backgroundColor: '#eef2ff', color: '#4f46e5' }}
                        onClick={() => navigate(`/seeker/application-tracking/${app.id}`)}
                      >
                        View Tracking
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                   <td colSpan="5" className="text-center p-4">
                    You haven't applied to any jobs yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={fetchApplications}
        />
      </div>
    </div>
  );
};

export default Applications;
