package com.cg.hamilq.web.controller;

import com.cg.hamilq.dto.request.JobPostRequest;
import com.cg.hamilq.dto.response.ApiResponse;
import com.cg.hamilq.dto.response.JobResponse;
import com.cg.hamilq.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Jobs", description = "Job posting and search — HR posts, Candidates browse")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    @Operation(summary = "Post a new job [HR/ADMIN]")
    public ResponseEntity<ApiResponse<JobResponse>> createJob(
            @Valid @RequestBody JobPostRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        JobResponse job = jobService.createJob(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Job posted successfully", job));
    }

    @GetMapping
    @Operation(summary = "Get all active jobs [ALL]")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getAllJobs() {
        return ResponseEntity.ok(ApiResponse.success(jobService.getAllActiveJobs()));
    }

    @GetMapping("/{jobId}")
    @Operation(summary = "Get job by ID [ALL]")
    public ResponseEntity<ApiResponse<JobResponse>> getJob(@PathVariable Long jobId) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobById(jobId)));
    }

    @GetMapping("/search")
    @Operation(summary = "Search jobs by keyword [ALL]")
    public ResponseEntity<ApiResponse<List<JobResponse>>> searchJobs(@RequestParam String keyword) {
        return ResponseEntity.ok(ApiResponse.success(jobService.searchJobs(keyword)));
    }

    @GetMapping("/my-postings")
    @Operation(summary = "Get jobs posted by logged-in HR [HR/ADMIN]")
    public ResponseEntity<ApiResponse<List<JobResponse>>> myPostings(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                jobService.getJobsPostedByHr(userDetails.getUsername())));
    }

    @PutMapping("/{jobId}")
    @Operation(summary = "Update a job [HR/ADMIN — must be owner]")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody JobPostRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        JobResponse updated = jobService.updateJob(jobId, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully", updated));
    }

    @DeleteMapping("/{jobId}")
    @Operation(summary = "Close a job [HR/ADMIN — must be owner]")
    public ResponseEntity<ApiResponse<Void>> closeJob(
            @PathVariable Long jobId,
            @AuthenticationPrincipal UserDetails userDetails) {
        jobService.closeJob(jobId, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Job closed successfully", null));
    }
}
