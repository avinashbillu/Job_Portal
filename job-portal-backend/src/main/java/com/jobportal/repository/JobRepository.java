package com.jobportal.repository;

import com.jobportal.entity.ExperienceLevel;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobStatus;
import com.jobportal.entity.JobType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobRepository extends JpaRepository<Job, Long> {

        // Pagination-based queries
        Page<Job> findByCompanyId(Long companyId, Pageable pageable);

        Page<Job> findByIsDeletedFalse(Pageable pageable);

        Page<Job> findByIsDeletedFalseAndJobStatus(JobStatus jobStatus, Pageable pageable);

        Page<Job> findByCompanyIdAndIsDeletedFalse(Long companyId, Pageable pageable);

        // Keyword search (non-deleted, OPEN jobs only)
        @Query("""
                            SELECT j FROM Job j
                            WHERE j.isDeleted = false
                            AND j.jobStatus = com.jobportal.entity.JobStatus.OPEN
                            AND (
                                LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                                OR LOWER(j.location) LIKE LOWER(CONCAT('%', :keyword, '%'))
                                OR LOWER(j.skills) LIKE LOWER(CONCAT('%', :keyword, '%'))
                            )
                        """)
        Page<Job> searchJobs(@Param("keyword") String keyword, Pageable pageable);

        // Advanced multi-filter search
        @Query("""
                            SELECT j FROM Job j
                            WHERE j.isDeleted = false
                            AND j.jobStatus = com.jobportal.entity.JobStatus.OPEN
                            AND (:title IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :title, '%')))
                            AND (:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%')))
                            AND (:minSalary IS NULL OR j.minSalary >= :minSalary)
                            AND (:maxSalary IS NULL OR j.maxSalary <= :maxSalary)
                            AND (:jobType IS NULL OR j.jobType = :jobType)
                            AND (:experienceLevel IS NULL OR j.experienceLevel = :experienceLevel)
                        """)
        Page<Job> advancedSearch(
                        @Param("title") String title,
                        @Param("location") String location,
                        @Param("minSalary") Double minSalary,
                        @Param("maxSalary") Double maxSalary,
                        @Param("jobType") JobType jobType,
                        @Param("experienceLevel") ExperienceLevel experienceLevel,
                        Pageable pageable);

        // Count queries
        long countByIsDeletedFalse();

        long countByIsDeletedFalseAndJobStatus(JobStatus jobStatus);

        long countByCompanyIdAndIsDeletedFalse(Long companyId);

        long countByCompanyIdAndIsDeletedFalseAndJobStatus(Long companyId, JobStatus jobStatus);
}
