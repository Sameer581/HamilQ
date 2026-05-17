package com.cg.hamilq.web.controller;

import com.cg.hamilq.dto.response.ApiResponse;
import com.cg.hamilq.dto.response.JobResponse;
import com.cg.hamilq.entity.Application;
import com.cg.hamilq.entity.Job;
import com.cg.hamilq.entity.User;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.repository.ApplicationRepository;
import com.cg.hamilq.repository.JobRepository;
import com.cg.hamilq.repository.ScoreRepository;
import com.cg.hamilq.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin", description = "Platform-wide admin operations [ADMIN only]")
public class AdminController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final ScoreRepository scoreRepository;

    public AdminController(UserRepository userRepository,
                           JobRepository jobRepository,
                           ApplicationRepository applicationRepository,
                           ScoreRepository scoreRepository) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.scoreRepository = scoreRepository;
    }

    @GetMapping("/users")
    @Operation(summary = "Get all registered users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userRepository.findAll()));
    }

    @GetMapping("/jobs")
    @Operation(summary = "Get all jobs (active and closed)")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getAllJobs() {
        List<JobResponse> jobs = jobRepository.findAll().stream()
                .map(job -> new JobResponse(
                        job.getId(), job.getTitle(), job.getDescription(),
                        job.getLocation(), job.getRequiredSkills(),
                        job.isActive(), job.getPostedAt(), job.getPostedBy().getFullName()))
                .toList();
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Platform analytics — totals and counts")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getAnalytics() {
        Map<String, Long> analytics = new HashMap<>();
        analytics.put("totalUsers", userRepository.count());
        analytics.put("totalJobs", jobRepository.count());
        analytics.put("activeJobs", (long) jobRepository.findByActiveTrue().size());
        analytics.put("totalApplications", applicationRepository.count());
        return ResponseEntity.ok(ApiResponse.success("Platform analytics", analytics));
    }

    @DeleteMapping("/users/{userId}")
    @Transactional
    @Operation(summary = "Delete a user account and all associated data")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // ── Step 1: Handle HR/Admin — delete jobs they posted ──
        List<Job> postedJobs = jobRepository.findByPostedById(userId);
        if (!postedJobs.isEmpty()) {
            List<Long> jobIds = postedJobs.stream().map(Job::getId).collect(Collectors.toList());

            // Delete scores for applications on those jobs
            scoreRepository.deleteByJobIdIn(jobIds);

            // Delete applications on those jobs
            for (Long jobId : jobIds) {
                List<Application> jobApps = applicationRepository.findByJobId(jobId);
                applicationRepository.deleteAll(jobApps);
            }

            // Delete the jobs themselves
            jobRepository.deleteAll(postedJobs);
        }

        // ── Step 2: Handle Candidate — delete their applications + scores ──
        List<Application> candidateApps = applicationRepository.findByCandidateId(userId);
        if (!candidateApps.isEmpty()) {
            List<Long> appIds = candidateApps.stream().map(Application::getId).collect(Collectors.toList());
            scoreRepository.deleteByApplicationIdIn(appIds);
            applicationRepository.deleteAll(candidateApps);
        }

        // ── Step 3: Finally delete the user ──
        userRepository.delete(user);

        return ResponseEntity.ok(ApiResponse.success("User and all associated data deleted successfully", null));
    }
}