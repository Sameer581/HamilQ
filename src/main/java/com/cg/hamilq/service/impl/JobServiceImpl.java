package com.cg.hamilq.service.impl;

import com.cg.hamilq.dto.request.JobPostRequest;
import com.cg.hamilq.dto.response.JobResponse;
import com.cg.hamilq.entity.Job;
import com.cg.hamilq.entity.User;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.exception.UnauthorizedActionException;
import com.cg.hamilq.repository.JobRepository;
import com.cg.hamilq.repository.UserRepository;
import com.cg.hamilq.service.JobService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobServiceImpl(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Override
    public JobResponse createJob(JobPostRequest request, String posterEmail) {
        User poster = getUserByEmail(posterEmail);

        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setPostedBy(poster);

        return mapToResponse(jobRepository.save(job));
    }

    @Override
    public JobResponse getJobById(Long jobId) {
        return mapToResponse(findJobById(jobId));
    }

    @Override
    public List<JobResponse> getAllActiveJobs() {
        return jobRepository.findByActiveTrue()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<JobResponse> searchJobs(String keyword) {
        return jobRepository.findByTitleContainingIgnoreCaseAndActiveTrue(keyword)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public JobResponse updateJob(Long jobId, JobPostRequest request, String requesterEmail) {
        Job job = findJobById(jobId);
        validateOwnership(job, requesterEmail);

        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setRequiredSkills(request.getRequiredSkills());

        return mapToResponse(jobRepository.save(job));
    }

    @Override
    public void closeJob(Long jobId, String requesterEmail) {
        Job job = findJobById(jobId);
        validateOwnership(job, requesterEmail);
        job.setActive(false);
        jobRepository.save(job);
    }

    @Override
    public List<JobResponse> getJobsPostedByHr(String hrEmail) {
        User hr = getUserByEmail(hrEmail);
        return jobRepository.findByPostedById(hr.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // ---- Helpers ----

    private Job findJobById(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private void validateOwnership(Job job, String requesterEmail) {
        if (!job.getPostedBy().getEmail().equals(requesterEmail)) {
            throw new UnauthorizedActionException("You are not authorized to modify this job");
        }
    }

    private JobResponse mapToResponse(Job job) {
        return new JobResponse(
                job.getId(),
                job.getTitle(),
                job.getDescription(),
                job.getLocation(),
                job.getRequiredSkills(),
                job.isActive(),
                job.getPostedAt(),
                job.getPostedBy().getFullName()
        );
    }
}
