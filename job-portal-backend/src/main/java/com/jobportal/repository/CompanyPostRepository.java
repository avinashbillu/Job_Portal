package com.jobportal.repository;

import com.jobportal.entity.CompanyPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanyPostRepository extends JpaRepository<CompanyPost, Long> {
    Page<CompanyPost> findByCompanyIdOrderByCreatedAtDesc(Long companyId, Pageable pageable);
}
