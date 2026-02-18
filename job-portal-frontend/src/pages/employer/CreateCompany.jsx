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
      if (response.data && response.data.data) {
        setFormData({
            ...response.data.data, // Spread existing data
            website: response.data.data.website || "" // Ensure website is not null
        });
        setIsEditing(true);
      }
    } catch (err) {
      // Ignore 404 - it means no profile exists yet
      if (err.response && err.response.status !== 404) {
        console.error("Error fetching company profile", err);
      }
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
        navigate("/employer/dashboard"); // Redirect only on Create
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
    return <div className="text-center mt-10">Loading profile...</div>;
  }

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div className="page-header">
        <h1>{isEditing ? "Manage Company Profile" : "Create Company Profile"}</h1>
        <p>{isEditing ? "Update your company details" : "Set up your company details to start posting jobs"}</p>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group mb-4">
              <label htmlFor="name">Company Name*</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group mb-4">
              <label htmlFor="location">Location*</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g. San Francisco, CA"
              />
            </div>

            <div className="form-group mb-4">
              <label htmlFor="website">Website</label>
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </div>

            <div className="form-group mb-6">
              <label htmlFor="description">About the Company*</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Tell us about your company culture and mission..."
                minLength={20}
                required
              ></textarea>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Saving..." : (isEditing ? "Update Profile" : "Create Profile")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCompany;
