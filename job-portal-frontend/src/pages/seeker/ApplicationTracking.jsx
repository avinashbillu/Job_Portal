import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import seekerApi from '../../services/seekerApi';

const ApplicationTracking = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTracking = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch basic application details (status, job title, company)
        const res = await seekerApi.getApplicationDetails(applicationId);
        const app = res.data?.data || res.data;

        if (!app) {
          throw new Error('Application not found');
        }

        // Map backend enum statuses to a step index in the timeline
        // Steps: 0 Applied, 1 Under Review, 2 Shortlisted, 3 Interview Scheduled, 4 Offer Decision, 5 Rejected
        const status = app.status;
        let stepIndex = 0; // default: APPLIED

        if (status === 'APPLIED') {
          stepIndex = 0;
        } else if (status === 'UNDER_REVIEW') {
          stepIndex = 1;
        } else if (status === 'SHORTLISTED') {
          stepIndex = 2;
        } else if (status === 'INTERVIEW_SCHEDULED') {
          stepIndex = 3;
        } else if (status === 'OFFERED') {
          stepIndex = 4;
        } else if (status === 'REJECTED') {
          stepIndex = 5;
        }

        let labels = [
          'Applied',
          'Under Review',
          'Shortlisted',
          'Interview Scheduled',
          status === 'OFFERED' ? 'Offered' : 'Offer Decision'
        ];

        if (status === 'REJECTED') {
          labels.push('Rejected');
        } else if (status === 'WITHDRAWN') {
          labels.push('Withdrawn');
        }

        const timeline = labels.map((label, index) => {
          // Terminal statuses (Rejected or Withdrawn)
          if (status === 'REJECTED' || status === 'WITHDRAWN') {
             return {
               status: label,
               label,
               completed: true, // all steps up to the terminal step are complete
               current: false
             };
          }

          // If OFFERED, the final step is completed
          if (status === 'OFFERED' && index === 4) {
             return {
               status: label,
               label,
               completed: true,
               current: false
             };
          }

          const completed = index < stepIndex;
          const current = index === stepIndex;

          return {
            status: label,
            label,
            completed,
            current,
          };
        });

        setTracking({
          jobTitle: app.jobTitle,
          company: app.companyName,
          timeline,
        });
      } catch (err) {
        console.error('Failed to load tracking', err);
        const msg =
          err.response?.data?.message ||
          'Unable to load application tracking. Please try again later.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchTracking();
  }, [applicationId]);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="page-header">
          <h1>Application Tracking</h1>
        </div>
        <div className="card">
          <div className="card-body">
            <p style={{ color: '#b91c1c', marginBottom: '1rem' }}>{error}</p>
            <button className="btn" onClick={() => navigate(-1)}>
              Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!tracking) return null;

  return (
    <div>
      <div className="page-header">
        <h1>Application Tracking</h1>
        <p>Follow the progress of your application in real time.</p>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>{tracking.jobTitle}</h2>
            <p style={{ margin: '4px 0', color: '#6b7280' }}>{tracking.company}</p>
          </div>
          <Link to="/seeker/applications" className="btn btn-outline">
            Back to My Applications
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <h3 style={{ marginBottom: '16px' }}>Application timeline</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
            {tracking.timeline?.map((item, index) => {
              const isCompleted = item.completed;
              const isCurrent = item.current;

              return (
                <div
                  key={`${item.status}-${index}`}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}
                >
                  {/* timeline indicator */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '999px',
                        backgroundColor: isCompleted ? '#22c55e' : isCurrent ? '#3b82f6' : '#e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: 12,
                        boxShadow: isCompleted || isCurrent ? '0 0 0 2px rgba(34,197,94,0.2)' : 'none',
                      }}
                    >
                      {isCompleted ? '✓' : ''}
                    </div>
                    {index < tracking.timeline.length - 1 && (
                      <div
                        style={{
                          width: 2,
                          flexGrow: 1,
                          background:
                            tracking.timeline[index + 1].completed || isCompleted
                              ? 'linear-gradient(to bottom, #22c55e, #bbf7d0)'
                              : '#e5e7eb',
                          marginTop: 4,
                        }}
                      ></div>
                    )}
                  </div>

                  {/* text area */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{item.label}</strong>
                        <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: 2 }}>
                          {isCompleted
                            ? 'Completed'
                            : isCurrent
                            ? 'In progress'
                            : 'Pending'}
                        </div>
                      </div>
                      {/* Date is optional in current design; show placeholder */}
                      <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>--</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationTracking;

