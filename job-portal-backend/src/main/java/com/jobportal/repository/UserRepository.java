package com.jobportal.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.jobportal.entity.Role;
import com.jobportal.entity.User;
import com.jobportal.entity.UserStatus;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    long countByRole(Role role);

    long countByStatus(UserStatus status);

    long countByRoleAndIsActiveTrue(Role role);

    Page<User> findByRole(Role role, Pageable pageable);
}
