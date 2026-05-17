package com.cg.hamilq.service.impl;

import com.cg.hamilq.dto.response.ApplicationResponse;
import com.cg.hamilq.dto.response.ScoreResponse;
import com.cg.hamilq.entity.*;
import com.cg.hamilq.exception.DuplicateApplicationException;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.exception.UnauthorizedActionException;
import com.cg.hamilq.repository.ApplicationRepository;
import com.cg.hamilq.repository.JobRepository;
import com.cg.hamilq.repository.UserRepository;
import com.cg.hamilq.service.ApplicationService;
import com.cg.hamilq.service.ScoringService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    private static final String UPLOAD_DIR = "uploads/resumes/";

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ScoringService scoringService;

    public ApplicationServiceImpl(ApplicationRepository applicationRepository,
                                   JobRepository jobRepository,
                                   UserRepository userRepository,
                                   ScoringService scoringService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.scoringService = scoringService;
    }

    @Override
    public ApplicationResponse apply(Long jobId, MultipartFile resume, String candidateEmail) {
        User candidate = getUserByEmail(candidateEmail);
        Job job = getJobById(jobId);

        if (!job.isActive()) {
            throw new IllegalStateException("This job is no longer accepting applications");
        }

        if (applicationRepository.existsByCandidateIdAndJobId(candidate.getId(), jobId)) {
            throw new DuplicateApplicationException("You have already applied for this job");
        }

        String resumePath = saveResume(resume, candidate.getId());
        String resumeText = extractTextFromFilename(resume.getOriginalFilename());

        Application application = new Application();
        application.setCandidate(candidate);
        application.setJob(job);
        application.setResumePath(resumePath);
        application.setResumeText(resumeText);
        application.setStatus(ApplicationStatus.APPLIED);

        Application saved = applicationRepository.save(application);

        // Auto-score after applying
        scoringService.scoreApplication(saved.getId());

        // Reload to include score
        Application withScore = applicationRepository.findById(saved.getId())
                .orElse(saved);

        return mapToResponse(withScore);
    }

    @Override
    public ApplicationResponse getApplicationById(Long applicationId) {
        return mapToResponse(findApplicationById(applicationId));
    }

    @Override
    public List<ApplicationResponse> getMyApplications(String candidateEmail) {
        User candidate = getUserByEmail(candidateEmail);
        return applicationRepository.findByCandidateId(candidate.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<ApplicationResponse> getApplicationsForJob(Long jobId) {
        getJobById(jobId); // validate job exists
        return applicationRepository.findByJobId(jobId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<ApplicationResponse> getRankedApplicationsForJob(Long jobId) {
        getJobById(jobId);
        return applicationRepository.findByJobIdOrderByScoreDesc(jobId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public ApplicationResponse updateStatus(Long applicationId, ApplicationStatus status, String hrEmail) {
        Application application = findApplicationById(applicationId);
        // Verify HR owns the job
        if (!application.getJob().getPostedBy().getEmail().equals(hrEmail)) {
            throw new UnauthorizedActionException("You are not authorized to update this application");
        }
        application.setStatus(status);
        return mapToResponse(applicationRepository.save(application));
    }

    @Override
    public List<ApplicationResponse> autoShortlist(Long jobId, int topN, String hrEmail) {
        Job job = getJobById(jobId);
        if (!job.getPostedBy().getEmail().equals(hrEmail)) {
            throw new UnauthorizedActionException("You are not authorized to shortlist for this job");
        }

        List<Application> ranked = applicationRepository.findByJobIdOrderByScoreDesc(jobId);

        // Reset all to APPLIED first, then shortlist top N
        ranked.forEach(a -> a.setStatus(ApplicationStatus.APPLIED));

        List<Application> topCandidates = ranked.stream().limit(topN).collect(Collectors.toList());
        topCandidates.forEach(a -> a.setStatus(ApplicationStatus.SHORTLISTED));

        applicationRepository.saveAll(ranked);

        return topCandidates.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // ---- Helpers ----

    private String saveResume(MultipartFile file, Long candidateId) {
        try {
            Path uploadPath = Paths.get(UPLOAD_DIR + candidateId);
            Files.createDirectories(uploadPath);
            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return filePath.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to store resume file", e);
        }
    }

    // In a real system, use Apache PDFBox or similar to extract text from PDF
    // For demo: store filename as placeholder text for scoring
    private String extractTextFromFilename(String filename) {
        return filename != null ? "Resume file: " + filename : "Resume uploaded";
    }

    private Application findApplicationById(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private Job getJobById(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
    }

    private ApplicationResponse mapToResponse(Application app) {
        ApplicationResponse res = new ApplicationResponse();
        res.setId(app.getId());
        res.setJobId(app.getJob().getId());
        res.setJobTitle(app.getJob().getTitle());
        res.setCandidateId(app.getCandidate().getId());
        res.setCandidateName(app.getCandidate().getFullName());
        res.setCandidateEmail(app.getCandidate().getEmail());
        res.setStatus(app.getStatus());
        res.setAppliedAt(app.getAppliedAt());

        if (app.getScore() != null) {
            Score s = app.getScore();
            res.setScore(new ScoreResponse(
                    s.getId(), s.getMatchScore(),
                    s.getMatchedSkills(), s.getMissingSkills(), s.getScoredAt()
            ));
        }
        return res;
    }
}
