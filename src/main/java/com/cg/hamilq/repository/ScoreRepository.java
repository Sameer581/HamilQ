package com.cg.hamilq.repository;

import com.cg.hamilq.entity.Score;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ScoreRepository extends JpaRepository<Score, Long> {

    Optional<Score> findByApplicationId(Long applicationId);

    boolean existsByApplicationId(Long applicationId);

    // Delete all scores for a list of application IDs
    @Modifying
    @Query("DELETE FROM Score s WHERE s.application.id IN :applicationIds")
    void deleteByApplicationIdIn(List<Long> applicationIds);

    // Delete all scores for applications belonging to a specific job
    @Modifying
    @Query("DELETE FROM Score s WHERE s.application.job.id IN :jobIds")
    void deleteByJobIdIn(List<Long> jobIds);
}