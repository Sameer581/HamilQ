package com.cg.hamilq.service;

import com.cg.hamilq.ai.AiScoringClient;
import com.cg.hamilq.ai.AiScoringResult;
import com.cg.hamilq.dto.response.ScoreResponse;
import com.cg.hamilq.entity.*;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.repository.ApplicationRepository;
import com.cg.hamilq.repository.ScoreRepository;
import com.cg.hamilq.service.impl.ScoringServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScoringServiceTest {

    @Mock private ApplicationRepository applicationRepository;
    @Mock private ScoreRepository scoreRepository;
    @Mock private AiScoringClient aiScoringClient;

    @InjectMocks
    private ScoringServiceImpl scoringService;

    private Application sampleApplication;
    private Score existingScore;

    @BeforeEach
    void setUp() {
        User candidate = new User("Alice", "alice@test.com", "pass", Role.ROLE_CANDIDATE);
        candidate.setId(1L);

        Job job = new Job();
        job.setId(1L);
        job.setTitle("Backend Engineer");
        job.setDescription("Build scalable microservices");
        job.setRequiredSkills("Java, Spring Boot, Kafka");

        sampleApplication = new Application();
        sampleApplication.setId(1L);
        sampleApplication.setCandidate(candidate);
        sampleApplication.setJob(job);
        sampleApplication.setResumeText("Experienced in Java, Spring Boot and REST APIs");

        existingScore = new Score();
        existingScore.setId(1L);
        existingScore.setApplication(sampleApplication);
        existingScore.setMatchScore(75.0);
        existingScore.setMatchedSkills("Java, Spring Boot");
        existingScore.setMissingSkills("Kafka");
    }

    @Test
    @DisplayName("scoreApplication → calls AI client and saves score")
    void scoreApplication_ValidApplication_SavesAndReturnsScore() {
        when(applicationRepository.findById(1L)).thenReturn(Optional.of(sampleApplication));
        when(scoreRepository.findByApplicationId(1L)).thenReturn(Optional.empty());
        when(aiScoringClient.getScore(anyString(), anyString(), anyString()))
                .thenReturn(new AiScoringResult(75.0, "Java, Spring Boot", "Kafka"));
        when(scoreRepository.save(any(Score.class))).thenReturn(existingScore);

        ScoreResponse result = scoringService.scoreApplication(1L);

        assertThat(result).isNotNull();
        assertThat(result.getMatchScore()).isEqualTo(75.0);
        assertThat(result.getMatchedSkills()).contains("Java");
        assertThat(result.getMissingSkills()).contains("Kafka");
        verify(aiScoringClient).getScore(anyString(), anyString(), anyString());
        verify(scoreRepository).save(any(Score.class));
    }

    @Test
    @DisplayName("scoreApplication → throws ResourceNotFoundException when application missing")
    void scoreApplication_NotFound_ThrowsException() {
        when(applicationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> scoringService.scoreApplication(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Application not found");
    }

    @Test
    @DisplayName("scoreApplication → updates existing score if already scored")
    void scoreApplication_AlreadyScored_UpdatesScore() {
        when(applicationRepository.findById(1L)).thenReturn(Optional.of(sampleApplication));
        when(scoreRepository.findByApplicationId(1L)).thenReturn(Optional.of(existingScore));
        when(aiScoringClient.getScore(anyString(), anyString(), anyString()))
                .thenReturn(new AiScoringResult(90.0, "Java, Spring Boot, Kafka", ""));
        when(scoreRepository.save(any(Score.class))).thenReturn(existingScore);

        ScoreResponse result = scoringService.scoreApplication(1L);

        assertThat(result).isNotNull();
        verify(scoreRepository, times(1)).save(existingScore);
    }

    @Test
    @DisplayName("getScoreForApplication → returns score when exists")
    void getScoreForApplication_Exists_ReturnsScore() {
        when(scoreRepository.findByApplicationId(1L)).thenReturn(Optional.of(existingScore));

        ScoreResponse result = scoringService.getScoreForApplication(1L);

        assertThat(result.getMatchScore()).isEqualTo(75.0);
        assertThat(result.getMatchedSkills()).isEqualTo("Java, Spring Boot");
    }

    @Test
    @DisplayName("getScoreForApplication → throws when not scored yet")
    void getScoreForApplication_NotFound_ThrowsException() {
        when(scoreRepository.findByApplicationId(5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> scoringService.getScoreForApplication(5L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Score not found");
    }
}
