package com.cg.hamilq.web.controller;

import com.cg.hamilq.dto.response.ApiResponse;
import com.cg.hamilq.dto.response.ApplicationResponse;
import com.cg.hamilq.dto.response.ScoreResponse;
import com.cg.hamilq.entity.ApplicationStatus;
import com.cg.hamilq.service.ApplicationService;
import com.cg.hamilq.service.ScoringService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Applications", description = "Apply for jobs, view and rank applicants")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final ScoringService scoringService;

    public ApplicationController(ApplicationService applicationService, ScoringService scoringService) {
        this.applicationService = applicationService;
        this.scoringService = scoringService;
    }

    @PostMapping(value = "/apply/{jobId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Apply for a job with resume upload [CANDIDATE]")
    public ResponseEntity<ApiResponse<ApplicationResponse>> apply(
            @PathVariable Long jobId,
            @RequestParam("resume") MultipartFile resume,
            @AuthenticationPrincipal UserDetails userDetails) {
        ApplicationResponse response = applicationService.apply(jobId, resume, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application submitted successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get my applications [CANDIDATE]")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> myApplications(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                applicationService.getMyApplications(userDetails.getUsername())));
    }

    @GetMapping("/{applicationId}")
    @Operation(summary = "Get application by ID [ALL authenticated]")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplication(
            @PathVariable Long applicationId) {
        return ResponseEntity.ok(ApiResponse.success(
                applicationService.getApplicationById(applicationId)));
    }

    @GetMapping("/job/{jobId}")
    @Operation(summary = "Get all applications for a job [HR/ADMIN]")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsForJob(
            @PathVariable Long jobId) {
        return ResponseEntity.ok(ApiResponse.success(
                applicationService.getApplicationsForJob(jobId)));
    }

    @GetMapping("/job/{jobId}/ranked")
    @Operation(summary = "Get AI-ranked applicants for a job [HR/ADMIN]")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getRankedApplications(
            @PathVariable Long jobId) {
        return ResponseEntity.ok(ApiResponse.success(
                applicationService.getRankedApplicationsForJob(jobId)));
    }

    @PatchMapping("/{applicationId}/status")
    @Operation(summary = "Update application status [HR/ADMIN]")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateStatus(
            @PathVariable Long applicationId,
            @RequestParam ApplicationStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {
        ApplicationResponse updated = applicationService.updateStatus(
                applicationId, status, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Status updated", updated));
    }

    @PostMapping("/job/{jobId}/shortlist")
    @Operation(summary = "Auto-shortlist top N candidates by AI score [HR/ADMIN]")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> autoShortlist(
            @PathVariable Long jobId,
            @RequestParam(defaultValue = "5") int topN,
            @AuthenticationPrincipal UserDetails userDetails) {
        List<ApplicationResponse> shortlisted = applicationService.autoShortlist(
                jobId, topN, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(
                "Top " + topN + " candidates shortlisted", shortlisted));
    }

    @PostMapping("/{applicationId}/score")
    @Operation(summary = "Re-score an application via AI [HR/ADMIN]")
    public ResponseEntity<ApiResponse<ScoreResponse>> scoreApplication(
            @PathVariable Long applicationId) {
        ScoreResponse score = scoringService.scoreApplication(applicationId);
        return ResponseEntity.ok(ApiResponse.success("Application scored", score));
    }

    @GetMapping("/{applicationId}/score")
    @Operation(summary = "Get AI score for an application [HR/ADMIN]")
    public ResponseEntity<ApiResponse<ScoreResponse>> getScore(@PathVariable Long applicationId) {
        return ResponseEntity.ok(ApiResponse.success(
                scoringService.getScoreForApplication(applicationId)));
    }
}
