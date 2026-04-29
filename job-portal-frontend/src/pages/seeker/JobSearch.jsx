import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import seekerApi from '../../services/seekerApi';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../auth/AuthContext';

const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filters
  const [filters, setFilters] = useState({
    title: '',
    location: '',
    jobType: '',
    salary: ''
  });

  const { user } = useAuth(); // to check if logged in (though this is protected route)

  const fetchJobs = async (pageNo = 0) => {
    setLoading(true);
    try {
      const response = await seekerApi.searchJobs({ ...filters, page: pageNo });
      const data = response.data?.data || response.data || response;
      setJobs(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNo);
    } catch (err) {
      console.error('Failed to search jobs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(0);
  }, []); // Initial load

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(0);
  };

  const handleApply = async (jobId) => {
    try {
      await seekerApi.applyToJob(jobId);
      alert('Applied successfully!');
      fetchJobs(page);
    } catch (err) {
      alert('Failed to apply: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSave = async (jobId, isSaved) => {
    try {
      if (isSaved) {
        await seekerApi.unsaveJob(jobId);
        alert('Job unsaved!');
      } else {
        await seekerApi.saveJob(jobId);
        alert('Job saved!');
      }
      fetchJobs(page);
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Find Your Next Role</h1>
        <p>Browse thousands of job opportunities</p>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} className="filters-bar" style={{ marginBottom: 0 }}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Job Title / Keywords"
                value={filters.title}
                onChange={(e) => setFilters({...filters, title: e.target.value})}
              />
            </div>
            <div className="form-group">
              <input
                type="text"
                placeholder="Location"
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
              />
            </div>
            <div className="form-group">
              <select
                value={filters.jobType}
                onChange={(e) => setFilters({...filters, jobType: e.target.value})}
              >
                <option value="">All Job Types</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
             <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="spinner"></div>
      ) : (
        <>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {jobs.length > 0 ? (
              jobs.map((job) => (
                <div key={job.id} className="card">
                  <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <Link 
                        to={`/seeker/jobs/${job.id}`}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', cursor: 'pointer' }}>
                          {job.title}
                        </h3>
                      </Link>
                      <p style={{ color: 'var(--primary)', fontWeight: 500, marginBottom: '0.5rem' }}>
                        {job.companyName} • {job.location}
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <span className="badge badge-info">{job.jobType}</span>
                        {job.minSalary && (
                          <span className="badge badge-success">
                            ${job.minSalary.toLocaleString()} - ${job.maxSalary?.toLocaleString()}
                          </span>
                        )}
                        <span className="badge badge-warning" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                          Posted {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="btn-group">
                      <Link
                        to={`/seeker/jobs/${job.id}`}
                        className="btn btn-outline"
                      >
                        View Details
                      </Link>
                       <button
                        className={`btn ${job.isSaved ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => handleSave(job.id, job.isSaved)}
                      >
                        {job.isSaved ? '❤️ Unsave' : '🤍 Save'}
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleApply(job.id)}
                        disabled={job.isApplied}
                        style={{ opacity: job.isApplied ? 0.7 : 1, cursor: job.isApplied ? 'not-allowed' : 'pointer' }}
                      >
                        {job.isApplied ? 'Applied' : 'Apply Now'}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No jobs found</h3>
                <p>Try adjusting your search filters.</p>
              </div>
            )}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={fetchJobs}
          />
        </>
      )}
    </div>
  );
};

export default JobSearch;
