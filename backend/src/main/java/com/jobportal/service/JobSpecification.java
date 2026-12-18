package com.jobportal.service;

import com.jobportal.entity.Job;
import com.jobportal.entity.enums.ExperienceLevel;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.JobType;
import com.jobportal.entity.enums.WorkMode;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public final class JobSpecification {

    private JobSpecification() {
    }

    public static Specification<Job> filterOpenJobs(
            String keyword,
            String location,
            String category,
            JobType jobType,
            WorkMode workMode,
            ExperienceLevel experienceLevel,
            BigDecimal minSalary,
            BigDecimal maxSalary
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), JobStatus.OPEN));

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), pattern);
                Predicate skillsMatch = cb.like(cb.lower(cb.coalesce(root.get("skillsRequired"), "")), pattern);
                Predicate companyMatch = cb.like(cb.lower(root.get("employer").get("companyName")), pattern);
                predicates.add(cb.or(titleMatch, descMatch, skillsMatch, companyMatch));
            }

            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location")), "%" + location.trim().toLowerCase() + "%"));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }

            if (workMode != null) {
                predicates.add(cb.equal(root.get("workMode"), workMode));
            }

            if (experienceLevel != null) {
                predicates.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }

            if (minSalary != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        cb.coalesce(root.get("maxSalary"), root.get("minSalary")),
                        minSalary
                ));
            }

            if (maxSalary != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        cb.coalesce(root.get("minSalary"), root.get("maxSalary")),
                        maxSalary
                ));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
