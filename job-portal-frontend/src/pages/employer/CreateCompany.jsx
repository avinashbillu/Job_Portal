import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import employerApi from "../../services/employerApi";

const CreateCompany = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    location: "",
    website: "",
    industry: "",
    size: "",
    establishedDate: "",
    companySize: "",
    headquarters: "",
    logoUrl: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchCompanyProfile();
  }, []);

  const fetchCompanyProfile = async () => {
    try {
      const response = await employerApi.getCompanyProfile();

      if (response.data?.data) {
        const company = response.data.data;

        setFormData({
          name: company.name || "",
          description: company.description || "",
          location: company.location || "",
          website: company.website || "",
          industry: company.industry || "",
          size: company.size || "",
          establishedDate: company.establishedDate || "",
          companySize: company.companySize || "",
          headquarters: company.headquarters || "",
          logoUrl: company.logoUrl || "",
        });

        setIsEditing(true);
      }
    } catch (err) {
      if (err.response && err.response.status !== 404) {
        console.error("Error fetching company profile", err);
      }
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isEditing) {
        await employerApi.updateCompany(formData);
        alert("Company profile updated successfully!");
      } else {
        await employerApi.createCompany(formData);
        alert("Company profile created successfully!");
        navigate("/employer/dashboard");
      }
    } catch (err) {
      const apiMessage = err.response?.data?.message;
      const validationErrors = err.response?.data?.data;
      const validationMessage =
        validationErrors && typeof validationErrors === "object"
          ? Object.values(validationErrors).join(", ")
          : "";

      const message =
        apiMessage ||
        validationMessage ||
        err.response?.data?.error ||
        err.message ||
        "Failed to save company profile.";

      setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isEditing ? "Company Profile" : "Create Company Profile"}</h1>
        <p>
          {isEditing
            ? "Manage your company information"
            : "Set up your company details to start posting jobs"}
        </p>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Company Name*</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Location*</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Website</label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Industry</label>
                <input
                  type="text"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  placeholder="e.g. Technology, Healthcare"
                />
              </div>

              <div className="form-group">
                <label>Company Size (Range)</label>
                <select name="size" value={formData.size} onChange={handleChange}>
                  <option value="">Select Range</option>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="500+">500+</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Established Date</label>
                <input
                  type="date"
                  name="establishedDate"
                  value={formData.establishedDate}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Full Company Size</label>
                <input
                  type="text"
                  name="companySize"
                  value={formData.companySize}
                  onChange={handleChange}
                  placeholder="e.g. 10,001+ employees"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Headquarters</label>
                <input
                  type="text"
                  name="headquarters"
                  value={formData.headquarters}
                  onChange={handleChange}
                  placeholder="e.g. Mountain View, CA"
                />
              </div>

              <div className="form-group">
                <label>Logo URL</label>
                <input
                  type="url"
                  name="logoUrl"
                  value={formData.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description*</label>
              <textarea
                rows="5"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEditing
                    ? "Update Profile"
                    : "Create Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCompany;
