import { useState, useEffect } from 'react';
import seekerApi from '../../services/seekerApi';
import '../../index.css';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // Form states
  const [editSection, setEditSection] = useState(null); // 'header', 'about', 'experience', 'education', 'skills'
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await seekerApi.getProfile();
      setProfile(res.data?.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch profile data');
      setLoading(false);
    }
  };

  const handleEdit = (section, data = {}) => {
    setEditSection(section);
    setFormData(data);
    setMessage(null);
  };

  const handleClose = () => {
    setEditSection(null);
    setFormData({});
  };

  const showMessage = (msg, type = 'success') => {
    setMessage({ text: msg, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editSection === 'header' || editSection === 'about') {
        const res = await seekerApi.updateProfile(formData);
        setProfile(res.data?.data);
      } else if (editSection === 'experience') {
        if (formData.id) {
          await seekerApi.updateExperience(formData.id, formData);
        } else {
          await seekerApi.addExperience(formData);
        }
        await fetchProfile();
      } else if (editSection === 'education') {
        if (formData.id) {
          await seekerApi.updateEducation(formData.id, formData);
        } else {
          await seekerApi.addEducation(formData);
        }
        await fetchProfile();
      } else if (editSection === 'skills') {
        await seekerApi.addSkill({ name: formData.name });
        await fetchProfile();
      }
      
      showMessage(`Section updated successfully!`);
      handleClose();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;
    try {
      if (type === 'experience') await seekerApi.deleteExperience(id);
      if (type === 'education') await seekerApi.deleteEducation(id);
      if (type === 'skill') await seekerApi.deleteSkill(id);
      
      showMessage('Deleted successfully');
      fetchProfile();
    } catch (err) {
      showMessage('Delete failed', 'error');
    }
  };

  if (loading) return <div className="loading">Loading Profile...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="profile-container">
      {message && (
        <div className={`alert-toast ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Profile Header */}
      <section className="profile-section header-card">
        <div className="header-bg"></div>
        <div className="header-content">
          <div className="profile-pic-container">
            {profile.profileImageUrl ? (
              <img 
                src={profile.profileImageUrl} 
                alt="Profile" 
                className="profile-pic"
              />
            ) : (
              <div className="profile-pic avatar-placeholder">
                {profile.fullName?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="header-info">
            <div className="flex-between">
              <div>
                <h1 className="seeker-name">{profile.fullName}</h1>
                <p className="seeker-headline">{profile.headline || 'No headline set'}</p>
                <p className="seeker-meta">
                  <span>📍 {profile.location || 'Location not set'}</span>
                  <span>📧 {profile.email}</span>
                  {profile.phoneNumber && <span>📞 {profile.phoneNumber}</span>}
                </p>
                <div className="contact-links">
                  {profile.linkedInUrl && <a href={profile.linkedInUrl} target="_blank" rel="noreferrer">LinkedIn</a>}
                  {profile.portfolioUrl && <a href={profile.portfolioUrl} target="_blank" rel="noreferrer">Portfolio</a>}
                </div>
              </div>
              <button className="btn-icon-edit" onClick={() => handleEdit('header', profile)}>✏️</button>
            </div>
            
            <div className="completeness-bar-container">
              <div className="flex-between">
                <span>Profile Completeness</span>
                <span>{profile.profileCompleteness}%</span>
              </div>
              <div className="completeness-bar">
                <div 
                  className="completeness-fill" 
                  style={{ width: `${profile.profileCompleteness}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="profile-section">
        <div className="section-header">
          <h2>About</h2>
          <button className="btn-icon-edit" onClick={() => handleEdit('about', profile)}>✏️</button>
        </div>
        <p className="summary-text">{profile.summary || 'Add a summary about yourself...'}</p>
      </section>

      {/* Experience Section */}
      <section className="profile-section">
        <div className="section-header">
          <h2>Experience</h2>
          <button className="btn-add" onClick={() => handleEdit('experience')}>+ Add</button>
        </div>
        <div className="list-container">
          {profile.experiences?.length > 0 ? (
            profile.experiences.map(exp => (
              <div key={exp.id} className="list-item">
                <div className="item-main">
                  <h3>{exp.role}</h3>
                  <p className="item-sub">{exp.companyName}</p>
                  <p className="item-dates">
                    {exp.startDate} - {exp.currentlyWorking ? 'Present' : exp.endDate}
                  </p>
                  {exp.description && <p className="item-desc">{exp.description}</p>}
                </div>
                <div className="item-actions">
                  <button className="btn-icon-sm" onClick={() => handleEdit('experience', exp)}>✏️</button>
                  <button className="btn-icon-sm delete" onClick={() => handleDelete('experience', exp.id)}>🗑️</button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-text">No experience added yet.</p>
          )}
        </div>
      </section>

      {/* Education Section */}
      <section className="profile-section">
        <div className="section-header">
          <h2>Education</h2>
          <button className="btn-add" onClick={() => handleEdit('education')}>+ Add</button>
        </div>
        <div className="list-container">
          {profile.education?.length > 0 ? (
            profile.education.map(edu => (
              <div key={edu.id} className="list-item">
                <div className="item-main">
                  <h3>{edu.institution}</h3>
                  <p className="item-sub">{edu.degree} in {edu.fieldOfStudy}</p>
                  <p className="item-dates">{edu.startDate} - {edu.endDate || 'Ongoing'}</p>
                  {edu.grade && <p className="item-grade">Grade: {edu.grade}</p>}
                </div>
                <div className="item-actions">
                  <button className="btn-icon-sm" onClick={() => handleEdit('education', edu)}>✏️</button>
                  <button className="btn-icon-sm delete" onClick={() => handleDelete('education', edu.id)}>🗑️</button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-text">No education added yet.</p>
          )}
        </div>
      </section>

      {/* Skills Section */}
      <section className="profile-section">
        <div className="section-header">
          <h2>Skills</h2>
          <button className="btn-add" onClick={() => handleEdit('skills')}>+ Add</button>
        </div>
        <div className="skills-grid">
          {profile.skills?.length > 0 ? (
            profile.skills.map(skill => (
              <div key={skill.id} className="skill-tag">
                {skill.name}
                <button 
                  className="skill-remove" 
                  onClick={() => handleDelete('skill', skill.id)}
                >×</button>
              </div>
            ))
          ) : (
            <p className="empty-text">No skills added yet.</p>
          )}
        </div>
      </section>

        {/* Modals */}
      {editSection && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{formData.id ? 'Edit' : 'Add'} {editSection.charAt(0).toUpperCase() + editSection.slice(1)}</h2>
              <button className="modal-close" onClick={handleClose}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit} className="profile-form">
                {editSection === 'header' && (
                  <>
                    <div className="form-group">
                      <label>Full Name</label>
                      <input 
                        type="text" 
                        value={formData.fullName || ''} 
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Headline</label>
                      <input 
                        type="text" 
                        value={formData.headline || ''} 
                        onChange={(e) => setFormData({...formData, headline: e.target.value})}
                        placeholder="e.g. Senior Software Engineer"
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Location</label>
                        <input 
                          type="text" 
                          value={formData.location || ''} 
                          onChange={(e) => setFormData({...formData, location: e.target.value})}
                        />
                      </div>
                      <div className="form-group">
                        <label>Phone Number</label>
                        <input 
                          type="text" 
                          value={formData.phoneNumber || ''} 
                          onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Profile Image URL</label>
                      <input 
                        type="text" 
                        value={formData.profileImageUrl || ''} 
                        onChange={(e) => setFormData({...formData, profileImageUrl: e.target.value})}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>LinkedIn URL</label>
                        <input 
                          type="text" 
                          value={formData.linkedInUrl || ''} 
                          onChange={(e) => setFormData({...formData, linkedInUrl: e.target.value})}
                        />
                      </div>
                      <div className="form-group">
                        <label>Portfolio URL</label>
                        <input 
                          type="text" 
                          value={formData.portfolioUrl || ''} 
                          onChange={(e) => setFormData({...formData, portfolioUrl: e.target.value})}
                        />
                      </div>
                    </div>
                  </>
                )}

                {editSection === 'about' && (
                  <div className="form-group">
                    <label>Summary</label>
                    <textarea 
                      rows="6"
                      value={formData.summary || ''} 
                      onChange={(e) => setFormData({...formData, summary: e.target.value})}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                )}

                {editSection === 'experience' && (
                  <>
                    <div className="form-group">
                      <label>Job Role</label>
                      <input 
                        type="text" 
                        value={formData.role || ''} 
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Company Name</label>
                      <input 
                        type="text" 
                        value={formData.companyName || ''} 
                        onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Start Date</label>
                        <input 
                          type="date" 
                          value={formData.startDate || ''} 
                          onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>End Date</label>
                        <input 
                          type="date" 
                          value={formData.endDate || ''} 
                          onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                          disabled={formData.currentlyWorking}
                        />
                      </div>
                    </div>
                    <div className="checkbox-group">
                      <input 
                          type="checkbox" 
                          id="currWorking"
                          checked={formData.currentlyWorking || false} 
                          onChange={(e) => setFormData({...formData, currentlyWorking: e.target.checked})}
                      />
                      <label htmlFor="currWorking">I am currently working here</label>
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea 
                        rows="4"
                        value={formData.description || ''} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                      />
                    </div>
                  </>
                )}

                {editSection === 'education' && (
                  <>
                    <div className="form-group">
                      <label>Institution</label>
                      <input 
                        type="text" 
                        value={formData.institution || ''} 
                        onChange={(e) => setFormData({...formData, institution: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Degree</label>
                      <input 
                        type="text" 
                        value={formData.degree || ''} 
                        onChange={(e) => setFormData({...formData, degree: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Field of Study</label>
                      <input 
                        type="text" 
                        value={formData.fieldOfStudy || ''} 
                        onChange={(e) => setFormData({...formData, fieldOfStudy: e.target.value})}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Start Date</label>
                        <input 
                          type="date" 
                          value={formData.startDate || ''} 
                          onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        />
                      </div>
                      <div className="form-group">
                        <label>End Date</label>
                        <input 
                          type="date" 
                          value={formData.endDate || ''} 
                          onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Grade/CGPA</label>
                      <input 
                        type="text" 
                        value={formData.grade || ''} 
                        onChange={(e) => setFormData({...formData, grade: e.target.value})}
                      />
                    </div>
                  </>
                )}

                {editSection === 'skills' && (
                  <div className="form-group">
                    <label>Skill Name</label>
                    <input 
                      type="text" 
                      value={formData.name || ''} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      autoFocus
                    />
                  </div>
                )}

                <div className="form-actions">
                  <button type="button" className="btn-cancel" onClick={handleClose}>Cancel</button>
                  <button type="submit" className="btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
