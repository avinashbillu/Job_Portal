import { useEffect, useState } from "react";
import employerApi from "../../services/employerApi";
import { useNavigate } from "react-router-dom";

const CompanyProfile = () => {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("about");
  const [showPostForm, setShowPostForm] = useState(false);
  const [postData, setPostData] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    industry: "",
    website: "",
    location: "",
    description: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const navigate = useNavigate();

  const fetchCompany = async () => {
    try {
      setLoading(true);
      const res = await employerApi.getCompanyProfile();
      const data = res.data?.data || null;
      setCompany(data);

      if (data) {
        setFormData({
          name: data.name || "",
          industry: data.industry || "",
          website: data.website || "",
          location: data.location || "",
          description: data.description || "",
        });
      }
    } catch (err) {
      console.error(err);
      // If no company profile exists yet (404), treat it as "no data"
      if (err.response?.status === 404) {
        setCompany(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
    fetchJobs();
    fetchPosts();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await employerApi.getCompanyJobs(0, 10);
      setJobs(res.data?.data?.content || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await employerApi.getCompanyPosts(0, 10);
      setPosts(res.data?.data?.content || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await employerApi.createCompanyPost(postData);
      setPostData({ title: "", content: "" });
      setShowPostForm(false);
      fetchPosts();
      alert("Post created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Company name is required";
    if (!formData.industry.trim()) errors.industry = "Industry is required";
    if (!formData.location.trim()) errors.location = "Location is required";
    if (!formData.description.trim()) errors.description = "Description is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: "" }));
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    setSuccessMessage("");
    setErrorMessage("");
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        website: formData.website.trim() || null,
        industry: formData.industry.trim(),
      };

      const response = company
        ? await employerApi.updateCompany(payload)
        : await employerApi.createCompany(payload);

      const updated = response.data?.data;
      setCompany(updated);
      setIsEditing(false);
      setSuccessMessage(
        company ? "Company profile updated successfully." : "Company profile created successfully."
      );
    } catch (error) {
      console.error(error);
      const apiMessage = error.response?.data?.message;
      const apiData = error.response?.data?.data;

      // Handle backend validation errors (400 with field error map)
      if (apiMessage === "Validation failed" && apiData && typeof apiData === "object") {
        const fieldErrors = {};
        Object.entries(apiData).forEach(([field, msg]) => {
          fieldErrors[field] = msg;
        });
        setFormErrors((prev) => ({ ...prev, ...fieldErrors }));
        setErrorMessage("Please fix the highlighted fields.");
      } else {
        const message =
          apiMessage || "Something went wrong while saving company profile.";
        setErrorMessage(message);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    );
  }

  // =========================
  // CREATE PROFILE VIEW
  // =========================
  if (!company) {
    return (
      <div className="card">
        <div className="card-body">
          <h2 style={{ marginBottom: "0.5rem" }}>Create your company profile</h2>
          <p style={{ marginBottom: "1.5rem", color: "#555" }}>
            Tell candidates more about your organisation. This profile is shown on
            your jobs and employer pages.
          </p>

          {successMessage && (
            <div className="alert alert-success" style={{ marginBottom: "1rem" }}>
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleCompanySubmit} className="auth-form">
            <div className="form-group">
              <label>Company Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleFormChange("name", e.target.value)}
                placeholder="Acme Inc."
              />
              {formErrors.name && (
                <small className="text-error">{formErrors.name}</small>
              )}
            </div>

            <div className="form-group">
              <label>Industry</label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) => handleFormChange("industry", e.target.value)}
                placeholder="Software, FinTech, Education..."
              />
              {formErrors.industry && (
                <small className="text-error">{formErrors.industry}</small>
              )}
            </div>

            <div className="form-group">
              <label>Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => handleFormChange("website", e.target.value)}
                placeholder="https://yourcompany.com"
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleFormChange("location", e.target.value)}
                placeholder="City, Country"
              />
              {formErrors.location && (
                <small className="text-error">{formErrors.location}</small>
              )}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="4"
                value={formData.description}
                onChange={(e) => handleFormChange("description", e.target.value)}
                placeholder="Describe your mission, culture and what makes your company special."
              />
              {formErrors.description && (
                <small className="text-error">{formErrors.description}</small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Creating profile..." : "Create Profile"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================
  // VIEW / EDIT EXISTING PROFILE
  // =========================
  return (
    <div>
      {/* HEADER */}
      <div
        style={{
          background: "linear-gradient(135deg, #6366f1, #4f46e5)",
          padding: "40px",
          borderRadius: "16px",
          color: "white",
          marginBottom: "25px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {company.logoUrl && (
              <img 
                src={company.logoUrl} 
                alt={company.name} 
                style={{ width: "80px", height: "80px", borderRadius: "12px", background: "white", objectFit: "contain" }} 
              />
            )}
            <div>
              <h1 style={{ margin: 0 }}>{company.name}</h1>
              <p style={{ opacity: 0.9, margin: "5px 0" }}>📍 {company.location} • {company.industry}</p>
              <span className="badge badge-success">{company.status}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-end" }}>
          {successMessage && (
            <div
              className="alert alert-success"
              style={{
                background: "rgba(16, 185, 129, 0.15)",
                color: "#ecfdf5",
                border: "1px solid rgba(16, 185, 129, 0.5)",
                padding: "6px 12px",
                borderRadius: "999px",
                fontSize: "0.8rem",
              }}
            >
              {successMessage}
            </div>
          )}
          {errorMessage && (
            <div
              className="alert alert-error"
              style={{
                background: "rgba(248, 113, 113, 0.15)",
                color: "#fee2e2",
                border: "1px solid rgba(248, 113, 113, 0.5)",
                padding: "6px 12px",
                borderRadius: "999px",
                fontSize: "0.8rem",
              }}
            >
              {errorMessage}
            </div>
          )}
          <button
            className="btn"
            style={{ background: "rgba(255,255,255,0.2)", color: "white", border: "1px solid white" }}
            onClick={() => setIsEditing((prev) => !prev)}
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>
      </div>

      {/* EDIT FORM */}
      {isEditing && (
        <div className="card" style={{ marginTop: "20px", marginBottom: "20px" }}>
          <div className="card-body">
            <h3 style={{ marginBottom: "1rem" }}>Edit Company Profile</h3>
            <form onSubmit={handleCompanySubmit}>
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFormChange("name", e.target.value)}
                />
                {formErrors.name && (
                  <small className="text-error">{formErrors.name}</small>
                )}
              </div>

              <div className="form-group">
                <label>Industry</label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => handleFormChange("industry", e.target.value)}
                />
                {formErrors.industry && (
                  <small className="text-error">{formErrors.industry}</small>
                )}
              </div>

              <div className="form-group">
                <label>Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleFormChange("website", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleFormChange("location", e.target.value)}
                />
                {formErrors.location && (
                  <small className="text-error">{formErrors.location}</small>
                )}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="4"
                  value={formData.description}
                  onChange={(e) => handleFormChange("description", e.target.value)}
                />
                {formErrors.description && (
                  <small className="text-error">{formErrors.description}</small>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setIsEditing(false);
                    setFormErrors({});
                    setSuccessMessage("");
                    if (company) {
                      setFormData({
                        name: company.name || "",
                        industry: company.industry || "",
                        website: company.website || "",
                        location: company.location || "",
                        description: company.description || "",
                      });
                    }
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABS */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "25px", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
        {["about", "posts", "jobs"].map((tab) => (
          <button
            key={tab}
            className={`btn ${activeTab === tab ? "btn-primary" : ""}`}
            style={{ 
              borderRadius: "20px",
              textTransform: "capitalize",
              padding: "8px 25px",
              background: activeTab === tab ? "" : "transparent",
              color: activeTab === tab ? "" : "#666",
              boxShadow: activeTab === tab ? "" : "none"
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ABOUT TAB */}
      {activeTab === "about" && (
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: "15px" }}>Company Overview</h3>
            <p style={{ lineHeight: "1.8", marginBottom: "30px", color: "#444" }}>
              {company.description}
            </p>

            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
              gap: "20px",
              background: "#f8f9fa",
              padding: "20px",
              borderRadius: "12px"
            }}>
              <div>
                <small style={{ color: "#666", display: "block" }}>Established</small>
                <strong>{company.establishedDate || "N/A"}</strong>
              </div>
              <div>
                <small style={{ color: "#666", display: "block" }}>Company Size</small>
                <strong>{company.companySize || company.size || "N/A"}</strong>
              </div>
              <div>
                <small style={{ color: "#666", display: "block" }}>Headquarters</small>
                <strong>{company.headquarters || "N/A"}</strong>
              </div>
              <div>
                <small style={{ color: "#666", display: "block" }}>Website</small>
                {company.website ? (
                  <a href={company.website} target="_blank" rel="noreferrer" style={{ color: "#4f46e5", fontWeight: "600" }}>
                    Visit Website ↗
                  </a>
                ) : (
                  <strong>N/A</strong>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POSTS TAB */}
      {activeTab === "posts" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3>Announcements</h3>
            <button className="btn btn-primary" onClick={() => setShowPostForm(!showPostForm)}>
              {showPostForm ? "Cancel" : "Create Post"}
            </button>
          </div>

          {showPostForm && (
            <div className="card" style={{ marginBottom: "25px", border: "1px solid #4f46e5" }}>
              <div className="card-body">
                <form onSubmit={handlePostSubmit}>
                  <div className="form-group">
                    <label>Title</label>
                    <input 
                      type="text" 
                      required 
                      value={postData.title}
                      onChange={(e) => setPostData({ ...postData, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Content</label>
                    <textarea 
                      rows="4" 
                      required 
                      value={postData.content}
                      onChange={(e) => setPostData({ ...postData, content: e.target.value })}
                    ></textarea>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? "Publishing..." : "Publish Post"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gap: "20px" }}>
            {posts.length > 0 ? (
              posts.map((post) => (
                <div key={post.id} className="card">
                  <div className="card-body">
                    <h4 style={{ margin: "0 0 10px 0" }}>{post.title}</h4>
                    <p style={{ color: "#444", marginBottom: "15px" }}>{post.content}</p>
                    <small style={{ color: "#888" }}>
                      Posted on {new Date(post.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center" style={{ padding: "40px", color: "#666" }}>
                No announcements yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* JOBS TAB */}
      {activeTab === "jobs" && (
        <div style={{ display: "grid", gap: "15px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <h3>Active Jobs</h3>
            <button className="btn btn-primary" onClick={() => navigate("/employer/jobs")}>
              Manage All Jobs
            </button>
          </div>
          
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div key={job.id} className="card hover-card">
                <div className="card-body" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h4 style={{ margin: "0 0 5px 0" }}>{job.title}</h4>
                    <p style={{ margin: 0, color: "#666" }}>📍 {job.location} • {job.experienceLevel}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="badge badge-info">{job.jobType}</span>
                    <p style={{ margin: "5px 0 0 0", fontSize: "0.9rem", color: "#888" }}>
                      Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center" style={{ padding: "40px", color: "#666" }}>
              No active jobs posted.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompanyProfile;
