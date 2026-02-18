package com.jobportal.repository;

import java.util.Optional;

import com.jobportal.entity.Company;
import com.jobportal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByOwnerId(Long ownerId);

    Optional<Company> findByOwnerEmail(String email);

    Optional<Company> findByOwner(User owner);
}
