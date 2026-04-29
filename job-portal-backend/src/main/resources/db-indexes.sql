-- Indexes for production Job Search performance

-- Search by title & location
CREATE INDEX idx_jobs_title ON jobs(title);
CREATE INDEX idx_jobs_location ON jobs(location);

-- Filter by jobType, jobStatus, and experienceLevel
CREATE INDEX idx_jobs_type ON jobs(job_type);
CREATE INDEX idx_jobs_status ON jobs(job_status);
CREATE INDEX idx_jobs_exp_level ON jobs(experience_level);

-- Performance for "Posted Within Days" (sorting/filtering by date)
CREATE INDEX idx_jobs_created_at ON jobs(created_at);

-- Performance for Company Name search
-- (Note: This is on the companies table, assuming job search joins companies)
CREATE INDEX idx_companies_name ON companies(name);
