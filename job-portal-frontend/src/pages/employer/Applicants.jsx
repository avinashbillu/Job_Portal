import { useState, useEffect } from 'react';
import employerApi from '../../services/employerApi';

const Applicants = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load jobs mainly for the dropdown
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const response = await employerApi.getJobs(0, 100); // Fetch reasonable amount
        const data = response.data || response;
        const jobList = data.content || [];
        setJobs(jobList);
        if (jobList.length > 0) {
          setSelectedJobId(jobList[0].id);
        }
      } catch (err) {
        console.error('Failed to load jobs for filter', err);
      }
    };
    loadJobs();
  }, []);

  // Fetch applicants when selected job changes
  useEffect(() => {
    if (!selectedJobId) return;

    const fetchApplicants = async () => {
      setLoading(true);
      try {
        const response = await employerApi.getApplications(selectedJobId);
        setApplicants(response.data || response || []);
      } catch (err) {
        console.error('Failed to load applicants', err);
        setApplicants([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [selectedJobId]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await employerApi.updateApplicationStatus(applicationId, newStatus);
      // Update local state
      setApplicants((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Review Applicants</h1>
        <p>Manage candidates for your job postings</p>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <div className="form-group">
            <label>Select Job Posting</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="mt-1"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="spinner"></div>
      ) : (
        <div className="table-container">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Candidate Name</th>
                  <th>Email</th>
                  <th>Applied On</th>
                  <th>Current Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applicants.length > 0 ? (
                  applicants.map((app) => (
                    <tr key={app.id}>
                      <td>{app.seekerName || 'N/A'}</td>
                      <td>{app.seekerEmail || 'N/A'}</td>
                      <td>{new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span
                          className={`badge ${
                            app.status === 'ACCEPTED'
                              ? 'badge-success'
                              : app.status === 'REJECTED'
                                ? 'badge-danger'
                                : 'badge-warning'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td>
                        <select
                          className="status-select"
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="SHORTLISTED">SHORTLISTED</option>
                          <option value="ACCEPTED">ACCEPTED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center p-4">
                      No applicants found for this job.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applicants;
