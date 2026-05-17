package com.cg.hamilq.repository;

import com.cg.hamilq.entity.Application;
import com.cg.hamilq.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByCandidateId(Long candidateId);

    List<Application> findByJobId(Long jobId);

    Optional<Application> findByCandidateIdAndJobId(Long candidateId, Long jobId);

    boolean existsByCandidateIdAndJobId(Long candidateId, Long jobId);

    List<Application> findByJobIdAndStatus(Long jobId, ApplicationStatus status);

    // Ranked applicants for a job ordered by AI score descending
    @Query("SELECT a FROM Application a LEFT JOIN a.score s WHERE a.job.id = :jobId ORDER BY s.matchScore DESC NULLS LAST")
    List<Application> findByJobIdOrderByScoreDesc(Long jobId);
}
