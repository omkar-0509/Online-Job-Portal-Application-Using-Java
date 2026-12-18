package com.jobportal.repository;

import com.jobportal.entity.EmployerProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmployerProfileRepository extends JpaRepository<EmployerProfile, Long> {

    Optional<EmployerProfile> findByUserId(Long userId);

    @Override
    @EntityGraph(attributePaths = {"user"})
    Page<EmployerProfile> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"user"})
    Page<EmployerProfile> findByVerified(boolean verified, Pageable pageable);

    long countByVerified(boolean verified);
}
