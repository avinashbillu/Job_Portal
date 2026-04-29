import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import seekerApi from '../../services/seekerApi';

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  const fetchJobDetails = async () => {
    try {
      const response = await seekerApi.getJobDetails(jobId);
      setJob(response.data?.data || response.data);
    } catch (err) {
      console.error('Failed to fetch job details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await seekerApi.applyToJob(jobId);
      alert('Applied successfully!');
      fetchJobDetails();
    } catch (err) {
      alert('Failed to apply: ' + (err.response?.data?.message || err.message));
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    try {
      if (job.isSaved) {
        await seekerApi.unsaveJob(jobId);
        alert('Job unsaved!');
      } else {
        await seekerApi.saveJob(jobId);
        alert('Job saved!');
      }
      fetchJobDetails();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) return <div className="spinner"></div>;
  if (!job) return <div>Job not found</div>;

  return (
    <div className="container py-4">
      <button className="btn btn-outline mb-4" onClick={() => navigate(-1)}>
        ← Back to Search
      </button>

      <div className="card">
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{job.title}</h1>
              <p style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '1rem' }}>
                {job.companyName} • {job.location}
              </p>
              
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <span className="badge badge-info">{job.jobType}</span>
                {job.minSalary && (
                  <span className="badge badge-success">
                    ${job.minSalary.toLocaleString()} - ${job.maxSalary?.toLocaleString()}
                  </span>
                )}
                <span className="badge badge-warning">
                  Exp: {job.experienceLevel}
                </span>
                <span className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                   Posted {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="btn-group">
              <button 
                className={`btn ${job.isSaved ? 'btn-primary' : 'btn-outline'}`} 
                onClick={handleSave}
              >
                {job.isSaved ? '❤️ Unsave Job' : '🤍 Save Job'}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleApply}
                disabled={applying || job.isApplied}
                style={{ opacity: job.isApplied ? 0.7 : 1, cursor: job.isApplied ? 'not-allowed' : 'pointer' }}
              >
                {applying ? 'Applying...' : job.isApplied ? 'Applied' : 'Apply Now'}
              </button>
            </div>
          </div>

          <hr style={{ margin: '2rem 0', borderColor: 'var(--border)' }} />

          <div className="job-description-content">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Job Description</h2>
            <div style={{ lineHeight: '1.7', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
              {job.description}
            </div>

            {job.skills && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Required Skills</h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {job.skills.split(',').map((skill, index) => (
                    <span key={index} className="badge badge-info" style={{ background: 'var(--bg-secondary)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <strong>Application Deadline:</strong> {job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : 'Not specified'}
              </p>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <strong>Openings:</strong> {job.openings}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
