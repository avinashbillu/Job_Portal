import { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';
import Pagination from '../../components/Pagination';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchJobs = async (pageNo) => {
    setLoading(true);
    try {
      const response = await adminApi.getJobs(pageNo, 10);
      const data = response.data || response;
      setJobs(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNo);
    } catch (err) {
      setError('Failed to fetch jobs.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(0);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await adminApi.deleteJob(id);
      fetchJobs(page);
    } catch (err) {
      alert('Failed to delete job.');
      console.error(err);
    }
  };

  if (loading && jobs.length === 0) return <div className="spinner"></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Job Management</h1>
        <p>Monitor and manage job postings</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Posted Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length > 0 ? (
                jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.title}</strong>
                    </td>
                    <td>{job.companyName}</td>
                    <td>{job.location}</td>
                    <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(job.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1rem' }}>
                    No jobs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={fetchJobs}
        />
      </div>
    </div>
  );
};

export default Jobs;
