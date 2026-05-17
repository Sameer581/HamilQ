package com.cg.hamilq.service;

import com.cg.hamilq.dto.response.ApplicationResponse;
import com.cg.hamilq.entity.ApplicationStatus;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ApplicationService {

    ApplicationResponse apply(Long jobId, MultipartFile resume, String candidateEmail);

    ApplicationResponse getApplicationById(Long applicationId);

    List<ApplicationResponse> getMyApplications(String candidateEmail);

    List<ApplicationResponse> getApplicationsForJob(Long jobId);

    List<ApplicationResponse> getRankedApplicationsForJob(Long jobId);

    ApplicationResponse updateStatus(Long applicationId, ApplicationStatus status, String hrEmail);

    List<ApplicationResponse> autoShortlist(Long jobId, int topN, String hrEmail);
}
