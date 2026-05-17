package com.cg.hamilq.service;

import com.cg.hamilq.dto.request.JobPostRequest;
import com.cg.hamilq.dto.response.JobResponse;
import com.cg.hamilq.entity.Job;
import com.cg.hamilq.entity.Role;
import com.cg.hamilq.entity.User;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.exception.UnauthorizedActionException;
import com.cg.hamilq.repository.JobRepository;
import com.cg.hamilq.repository.UserRepository;
import com.cg.hamilq.service.impl.JobServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private JobServiceImpl jobService;

    private User hrUser;
    private Job sampleJob;
    private JobPostRequest jobPostRequest;

    @BeforeEach
    void setUp() {
        hrUser = new User("HR Manager", "hr@cg.com", "encoded", Role.ROLE_HR);
        hrUser.setId(1L);

        sampleJob = new Job();
        sampleJob.setId(10L);
        sampleJob.setTitle("Java Developer");
        sampleJob.setDescription("Spring Boot expert needed");
        sampleJob.setLocation("Bangalore");
        sampleJob.setRequiredSkills("Java, Spring Boot, PostgreSQL");
        sampleJob.setActive(true);
        sampleJob.setPostedBy(hrUser);

        jobPostRequest = new JobPostRequest();
        jobPostRequest.setTitle("Java Developer");
        jobPostRequest.setDescription("Spring Boot expert needed");
        jobPostRequest.setLocation("Bangalore");
        jobPostRequest.setRequiredSkills("Java, Spring Boot, PostgreSQL");
    }

    @Test
    @DisplayName("createJob → saves job and returns response")
    void createJob_ValidRequest_ReturnsSavedJob() {
        when(userRepository.findByEmail("hr@cg.com")).thenReturn(Optional.of(hrUser));
        when(jobRepository.save(any(Job.class))).thenReturn(sampleJob);

        JobResponse result = jobService.createJob(jobPostRequest, "hr@cg.com");

        assertThat(result).isNotNull();
        assertThat(result.getTitle()).isEqualTo("Java Developer");
        assertThat(result.getPostedByName()).isEqualTo("HR Manager");
        verify(jobRepository, times(1)).save(any(Job.class));
    }

    @Test
    @DisplayName("createJob → throws ResourceNotFoundException when HR not found")
    void createJob_UnknownEmail_ThrowsResourceNotFound() {
        when(userRepository.findByEmail("unknown@cg.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobService.createJob(jobPostRequest, "unknown@cg.com"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("User not found");
    }

    @Test
    @DisplayName("getAllActiveJobs → returns only active jobs")
    void getAllActiveJobs_ReturnsActiveOnly() {
        when(jobRepository.findByActiveTrue()).thenReturn(List.of(sampleJob));

        List<JobResponse> result = jobService.getAllActiveJobs();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).isActive()).isTrue();
    }

    @Test
    @DisplayName("closeJob → throws UnauthorizedActionException when not owner")
    void closeJob_NotOwner_ThrowsUnauthorized() {
        when(jobRepository.findById(10L)).thenReturn(Optional.of(sampleJob));

        assertThatThrownBy(() -> jobService.closeJob(10L, "other@cg.com"))
                .isInstanceOf(UnauthorizedActionException.class)
                .hasMessageContaining("not authorized");
    }

    @Test
    @DisplayName("closeJob → sets job inactive when called by owner")
    void closeJob_Owner_SetsJobInactive() {
        when(jobRepository.findById(10L)).thenReturn(Optional.of(sampleJob));
        when(jobRepository.save(any(Job.class))).thenReturn(sampleJob);

        jobService.closeJob(10L, "hr@cg.com");

        assertThat(sampleJob.isActive()).isFalse();
        verify(jobRepository).save(sampleJob);
    }

    @Test
    @DisplayName("getJobById → throws ResourceNotFoundException when not found")
    void getJobById_NotFound_ThrowsException() {
        when(jobRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobService.getJobById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Job not found");
    }
}
