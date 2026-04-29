import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import seekerApi from '../../services/seekerApi';

const SavedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const response = await seekerApi.getSavedJobs();
        setJobs(response.data?.data || response.data || response || []);
      } catch (err) {
        console.error('Failed to load saved jobs', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, []);

  const handleApply = async (jobId) => {
    try {
      await seekerApi.applyToJob(jobId);
      alert('Applied successfully!');
    } catch (err) {
      alert('Failed to apply');
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Saved Jobs</h1>
        <p>Jobs you have bookmarked for later</p>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {jobs.length > 0 ? (
          jobs.map((job) => (
            <div key={job.id} className="card">
              <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                   <Link 
                     to={`/seeker/jobs/${job.id}`}
                     style={{ textDecoration: 'none', color: 'inherit' }}
                   >
                     <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', cursor: 'pointer' }}>
                       {job.title}
                     </h3>
                   </Link>
                    <p style={{ color: 'var(--primary)', fontWeight: 500 }}>
                      {job.companyName} • {job.location}
                    </p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => handleApply(job.id)}
                >
                  Apply Now
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-icon">❤️</div>
            <h3>No saved jobs</h3>
            <p>Go to the Job Search page to find and save jobs.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;
