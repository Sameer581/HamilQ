package com.cg.hamilq.repository;

import com.cg.hamilq.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByActiveTrue();

    List<Job> findByPostedById(Long userId);

    List<Job> findByTitleContainingIgnoreCaseAndActiveTrue(String keyword);
}
