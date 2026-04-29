package com.jobportal.specification;

import com.jobportal.dto.seeker.JobSearchRequestDTO;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class JobSpecification {

    public static Specification<Job> getSearchSpecification(JobSearchRequestDTO request) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 1. Only return ACTIVE/OPEN jobs
            predicates.add(criteriaBuilder.equal(root.get("jobStatus"), JobStatus.OPEN));

            // 2. Not deleted
            predicates.add(criteriaBuilder.equal(root.get("isDeleted"), false));

            // 3. Keyword search (Title & Description) - Case Insensitive
            if (StringUtils.hasText(request.getKeyword())) {
                String keyword = "%" + request.getKeyword().toLowerCase() + "%";
                Predicate titlePredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), keyword);
                Predicate descPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), keyword);
                predicates.add(criteriaBuilder.or(titlePredicate, descPredicate));
            }

            // 4. Location
            if (StringUtils.hasText(request.getLocation())) {
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("location")),
                        "%" + request.getLocation().toLowerCase() + "%"));
            }

            // 5. Job Type
            if (request.getJobType() != null) {
                predicates.add(criteriaBuilder.equal(root.get("jobType"), request.getJobType()));
            }

            // 6. Experience Level
            if (request.getExperienceLevel() != null) {
                predicates.add(criteriaBuilder.equal(root.get("experienceLevel"), request.getExperienceLevel()));
            }

            // 7. Salary range
            if (request.getMinSalary() != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("minSalary"), request.getMinSalary()));
            }
            if (request.getMaxSalary() != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("maxSalary"), request.getMaxSalary()));
            }

            // 8. Company Name (Join)
            if (StringUtils.hasText(request.getCompanyName())) {
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("company").get("name")),
                        "%" + request.getCompanyName().toLowerCase() + "%"));
            }

            // 9. Posted within days
            if (request.getPostedWithinDays() != null) {
                LocalDateTime startDate = LocalDateTime.now().minusDays(request.getPostedWithinDays());
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), startDate));
            }

            // Avoid N+1 Problem for Company
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("company");
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
