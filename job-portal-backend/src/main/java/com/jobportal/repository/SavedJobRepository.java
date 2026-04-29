package com.jobportal.repository;

import com.jobportal.entity.SavedJob;
import com.jobportal.entity.User;
import com.jobportal.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
    List<SavedJob> findByUser(User user);

    Optional<SavedJob> findByUserAndJob(User user, Job job);

    boolean existsByUserAndJob(User user, Job job);

    boolean existsByUserIdAndJobId(Long userId, Long jobId);

    long countByUser(User user);

    void deleteByUserAndJob(User user, Job job);
}
