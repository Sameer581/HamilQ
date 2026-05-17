package com.cg.hamilq.service;

import com.cg.hamilq.dto.request.JobPostRequest;
import com.cg.hamilq.dto.response.JobResponse;

import java.util.List;

public interface JobService {

    JobResponse createJob(JobPostRequest request, String posterEmail);

    JobResponse getJobById(Long jobId);

    List<JobResponse> getAllActiveJobs();

    List<JobResponse> searchJobs(String keyword);

    JobResponse updateJob(Long jobId, JobPostRequest request, String requesterEmail);

    void closeJob(Long jobId, String requesterEmail);

    List<JobResponse> getJobsPostedByHr(String hrEmail);
}
