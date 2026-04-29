import { useState, useEffect } from 'react';
import employerApi from '../../services/employerApi';

const Applicants = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  // Load jobs mainly for the dropdown
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await employerApi.getJobs(0, 100); // Fetch reasonable amount
        if (res.data && res.data.success && res.data.data) {
          const jobList = res.data.data.content || [];
          setJobs(jobList);
          if (jobList.length > 0) {
            setSelectedJobId(jobList[0].id);
          }
        } else {
          setJobs([]);
          setSelectedJobId('');
        }
      } catch (err) {
        console.error('Failed to load jobs for filter', err);
        setJobs([]);
        setSelectedJobId('');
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
        if (response.data && response.data.success && response.data.data) {
          setApplicants(response.data.data.content || []);
          // If there's pagination on this endpoint, update totalPages
          setTotalPages(response.data.data.totalPages || 0);
        } else {
          setApplicants([]);
          setTotalPages(0);
        }
      } catch (err) {
        console.error('Failed to load applicants', err);
        setApplicants([]);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [selectedJobId]);

  // Display labels for backend enum values
  const statusDisplayMap = {
    APPLIED: 'PENDING',
    SHORTLISTED: 'SHORTLISTED',
    OFFERED: 'ACCEPTED',
    REJECTED: 'REJECTED',
  };

  const getDisplayStatus = (backendStatus) => statusDisplayMap[backendStatus] || backendStatus;

  const handleStatusChange = async (applicationId, newStatus) => {
    // Avoid unnecessary calls if status didn't actually change
    const current = applicants.find((a) => a.id === applicationId)?.status;
    if (!newStatus || current === newStatus) {
      return;
    }

    try {
      setUpdatingId(applicationId);
      await employerApi.updateApplicationStatus(applicationId, newStatus);
      // Update local state with the backend enum value
      setApplicants((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      showToast('Application status updated successfully', 'success');
    } catch (err) {
      console.error('Failed to update status', err);
      showToast('Unable to update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const openProfileModal = (applicant) => {
    setSelectedApplicant(applicant);
    setShowProfileModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Review Applicants</h1>
        <p>Manage candidates for your job postings</p>
      </div>

      {toast && (
        <div
          className={`alert ${
            toast.type === 'error' ? 'alert-error' : 'alert-success'
          }`}
          style={{ marginBottom: '1rem' }}
        >
          {toast.message}
        </div>
      )}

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
                      <td>{app.applicantName || 'N/A'}</td>
                      <td>{app.applicantEmail || 'N/A'}</td>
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
                          {getDisplayStatus(app.status)}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2 align-center">
                          <select
                            className="status-select"
                            value={app.status}
                            disabled={updatingId === app.id}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          >
                            <option value="APPLIED">PENDING</option>
                            <option value="SHORTLISTED">SHORTLISTED</option>
                            <option value="OFFERED">ACCEPTED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => openProfileModal(app)}
                          >
                            View Profile
                          </button>
                        </div>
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

      {/* Ultra-Premium Profile Modal */}
      {showProfileModal && selectedApplicant && (
        <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="modal applicant-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <button className="close-btn-ultra" onClick={() => setShowProfileModal(false)}>
                <i className="fas fa-times"></i>
              </button>

              {/* Ultra Header */}
              <div className="profile-ultra-header">
                <div className="avatar-aura-wrapper">
                  <div className="avatar-aura">
                    <div className="profile-avatar-inner">
                      {selectedApplicant.applicantProfile?.profileImageUrl ? (
                        <img
                          src={selectedApplicant.applicantProfile.profileImageUrl}
                          alt={selectedApplicant.applicantName}
                        />
                      ) : (
                        <div className="avatar-placeholder">
                          {selectedApplicant.applicantName?.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="profile-ultra-info">
                  <h2>{selectedApplicant.applicantName}</h2>
                  <p className="profile-ultra-headline">
                    {selectedApplicant.applicantProfile?.headline || "Senior Professional Candidate"}
                  </p>
                  <div className="ultra-contact-grid">
                    <div className="ultra-contact-item">
                      <i className="fas fa-envelope-open-text"></i>
                      <span>{selectedApplicant.applicantEmail}</span>
                    </div>
                    {selectedApplicant.applicantProfile?.phoneNumber && (
                      <div className="ultra-contact-item">
                        <i className="fas fa-mobile-alt"></i>
                        <span>{selectedApplicant.applicantProfile.phoneNumber}</span>
                      </div>
                    )}
                    {selectedApplicant.applicantProfile?.location && (
                      <div className="ultra-contact-item">
                        <i className="fas fa-layer-group"></i>
                        <span>{selectedApplicant.applicantProfile.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Ultra Body */}
              <div className="profile-ultra-body">
                <div className="glass-card">
                  <div className="ultra-section-title">Professional Narrative</div>
                  <p className="neon-desc">
                    {selectedApplicant.applicantProfile?.summary || 
                      "A dedicated professional with a proven track record of excellence and a passion for driving innovation in their field."}
                  </p>
                </div>

                <div className="glass-card">
                  <div className="ultra-section-title">Core Competencies</div>
                  <div className="premium-skills-wrap">
                    {selectedApplicant.applicantProfile?.skills?.length > 0 ? (
                      selectedApplicant.applicantProfile.skills.map(skill => (
                        <div key={skill.id} className="premium-skill-badge">
                          <i className="fas fa-rocket"></i>
                          {skill.name}
                        </div>
                      ))
                    ) : (
                      <span className="text-muted">Skills profile is being updated.</span>
                    )}
                  </div>
                </div>

                {selectedApplicant.applicantProfile?.experiences?.length > 0 && (
                  <div className="glass-card">
                    <div className="ultra-section-title">Career Milestones</div>
                    <div className="neon-timeline">
                      {selectedApplicant.applicantProfile.experiences.map(exp => (
                        <div key={exp.id} className="neon-item">
                          <h3>{exp.role}</h3>
                          <div className="neon-subtitle">{exp.companyName}</div>
                          <div className="neon-date-badge">
                            <i className="far fa-calendar-check"></i>
                            {new Date(exp.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })} - 
                            {exp.currentlyWorking ? ' Present' : ` ${new Date(exp.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`}
                          </div>
                          <p className="neon-desc">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedApplicant.applicantProfile?.education?.length > 0 && (
                  <div className="glass-card">
                    <div className="ultra-section-title">Academic Excellence</div>
                    <div className="neon-timeline">
                      {selectedApplicant.applicantProfile.education.map(edu => (
                        <div key={edu.id} className="neon-item">
                          <h3>{edu.institution}</h3>
                          <div className="neon-subtitle">{edu.degree} in {edu.fieldOfStudy}</div>
                          <div className="neon-date-badge">
                            <i className="fas fa-award"></i>
                            {edu.startDate && new Date(edu.startDate).getFullYear()} - {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                          </div>
                          {edu.grade && <p className="neon-desc">Distinction Grade: {edu.grade}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Footer Actions */}
              <div className="floating-actions-bar">
                {selectedApplicant.resumeUrl && (
                  <a href={selectedApplicant.resumeUrl} target="_blank" rel="noreferrer" className="ultra-btn ultra-btn-primary">
                    <i className="fas fa-file-contract"></i> Review Full Dossier
                  </a>
                )}
                {selectedApplicant.applicantProfile?.linkedInUrl && (
                  <a href={selectedApplicant.applicantProfile.linkedInUrl} target="_blank" rel="noreferrer" className="ultra-btn ultra-btn-outline">
                    <i className="fab fa-linkedin-in"></i> LinkedIn Network
                  </a>
                )}
                {selectedApplicant.applicantProfile?.portfolioUrl && (
                  <a href={selectedApplicant.applicantProfile.portfolioUrl} target="_blank" rel="noreferrer" className="ultra-btn ultra-btn-outline">
                    <i className="fas fa-external-link-alt"></i> Digital Portfolio
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applicants;
