import { useState, useEffect } from "react";
import employerApi from "../../services/employerApi";
import Pagination from "../../components/Pagination";

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentJob, setCurrentJob] = useState({
    title: "",
    description: "",
    location: "",
    skills: "",
    minSalary: "",
    maxSalary: "",
    jobType: "FULL_TIME",
  });

  const fetchJobs = async (pageNo) => {
    setLoading(true);
    try {
      const response = await employerApi.getJobs(pageNo, 10);
      const apiResponse = response.data;
      if (apiResponse && apiResponse.success && apiResponse.data) {
        setJobs(apiResponse.data.content || []);
        setTotalPages(apiResponse.data.totalPages || 0);
      } else {
        setJobs([]);
        setTotalPages(0);
      }
      setPage(pageNo);
    } catch (err) {
      setError("Failed to fetch jobs.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(0);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await employerApi.deleteJob(id);
      fetchJobs(page);
    } catch (err) {
      alert("Failed to delete job.");
    }
  };

  const handleOpenModal = (job = null) => {
    if (job) {
      setIsEditing(true);
      setCurrentJob({
        ...job,
        skills: job.skills || "",
        minSalary: job.minSalary ?? "",
        maxSalary: job.maxSalary ?? "",
      });
    } else {
      setIsEditing(false);
      setCurrentJob({
        title: "",
        description: "",
        location: "",
        skills: "",
        minSalary: "",
        maxSalary: "",
        jobType: "FULL_TIME",
      });
    }
    setShowModal(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...currentJob,
        minSalary:
          currentJob.minSalary === ""
            ? undefined
            : Number(currentJob.minSalary),
        maxSalary:
          currentJob.maxSalary === ""
            ? undefined
            : Number(currentJob.maxSalary),
      };
      if (isEditing) {
        await employerApi.updateJob(currentJob.id, payload);
      } else {
        await employerApi.createJob(payload);
      }
      setShowModal(false);
      fetchJobs(page);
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
        "Failed to save job details.";
      alert(message);
      console.error(err);
    }
  };

  return (
    <div>
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1>Manage Jobs</h1>
          <p>Create and manage your job postings</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          + Post New Job
        </button>
      </div>

      {loading && jobs.length === 0 ? (
        <div className="loading-page">
          <div className="spinner"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No jobs posted yet</h3>
            <p>Create your first job posting to start hiring candidates.</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: "1rem" }}
              onClick={() => handleOpenModal()}
            >
              + Post Job
            </button>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Salary</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.title}</strong>
                    </td>
                    <td>{job.location}</td>
                    <td>
                      <span className="badge badge-primary">{job.jobType}</span>
                    </td>
                    <td>
                      {job.minSalary
                        ? `${job.minSalary} - ${job.maxSalary || ""}`
                        : "Not disclosed"}
                    </td>
                    <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleOpenModal(job)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(job.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={fetchJobs}
          />
        </div>
      )}

      {/* Modal for Create/Edit Job */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Job" : "Post New Job"}</h2>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form id="jobForm" onSubmit={handleSaveJob}>
                <div className="form-group mb-3">
                  <label>Job Title*</label>
                  <input
                    type="text"
                    value={currentJob.title}
                    onChange={(e) =>
                      setCurrentJob({ ...currentJob, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-row mb-3">
                  <div className="form-group">
                    <label>Location*</label>
                    <input
                      type="text"
                      value={currentJob.location}
                      onChange={(e) =>
                        setCurrentJob({
                          ...currentJob,
                          location: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Job Type</label>
                    <select
                      value={currentJob.jobType}
                      onChange={(e) =>
                        setCurrentJob({
                          ...currentJob,
                          jobType: e.target.value,
                        })
                      }
                    >
                      <option value="FULL_TIME">Full Time</option>
                      <option value="PART_TIME">Part Time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="REMOTE">Remote</option>
                    </select>
                  </div>
                </div>
                <div className="form-group mb-3">
                  <label>Salary Range</label>
                  <input
                    type="number"
                    value={currentJob.minSalary}
                    onChange={(e) =>
                      setCurrentJob({
                        ...currentJob,
                        minSalary: e.target.value,
                      })
                    }
                    placeholder="Minimum salary"
                    required
                  />
                </div>
                <div className="form-group mb-3">
                  <label>Maximum Salary</label>
                  <input
                    type="number"
                    value={currentJob.maxSalary}
                    onChange={(e) =>
                      setCurrentJob({
                        ...currentJob,
                        maxSalary: e.target.value,
                      })
                    }
                    placeholder="Maximum salary"
                  />
                </div>
                <div className="form-group mb-3">
                  <label>Skills*</label>
                  <input
                    type="text"
                    value={currentJob.skills}
                    onChange={(e) =>
                      setCurrentJob({ ...currentJob, skills: e.target.value })
                    }
                    placeholder="e.g. Java, Spring Boot, React"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description*</label>
                  <textarea
                    rows="5"
                    value={currentJob.description}
                    onChange={(e) =>
                      setCurrentJob({
                        ...currentJob,
                        description: e.target.value,
                      })
                    }
                    required
                  ></textarea>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button type="submit" form="jobForm" className="btn btn-primary">
                Save Job
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageJobs;
