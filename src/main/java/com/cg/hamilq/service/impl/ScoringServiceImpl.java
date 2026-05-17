package com.cg.hamilq.service.impl;

import com.cg.hamilq.ai.AiScoringClient;
import com.cg.hamilq.ai.AiScoringResult;
import com.cg.hamilq.dto.response.ScoreResponse;
import com.cg.hamilq.entity.Application;
import com.cg.hamilq.entity.Score;
import com.cg.hamilq.exception.ResourceNotFoundException;
import com.cg.hamilq.repository.ApplicationRepository;
import com.cg.hamilq.repository.ScoreRepository;
import com.cg.hamilq.service.ScoringService;
import org.springframework.stereotype.Service;

@Service
public class ScoringServiceImpl implements ScoringService {

    private final ApplicationRepository applicationRepository;
    private final ScoreRepository scoreRepository;
    private final AiScoringClient aiScoringClient;

    public ScoringServiceImpl(ApplicationRepository applicationRepository,
                               ScoreRepository scoreRepository,
                               AiScoringClient aiScoringClient) {
        this.applicationRepository = applicationRepository;
        this.scoreRepository = scoreRepository;
        this.aiScoringClient = aiScoringClient;
    }

    @Override
    public ScoreResponse scoreApplication(Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationId));

        // If already scored, re-score and update
        Score score = scoreRepository.findByApplicationId(applicationId)
                .orElse(new Score());

        AiScoringResult result = aiScoringClient.getScore(
                application.getResumeText(),
                application.getJob().getDescription(),
                application.getJob().getRequiredSkills()
        );

        score.setApplication(application);
        score.setMatchScore(result.getMatchScore());
        score.setMatchedSkills(result.getMatchedSkills());
        score.setMissingSkills(result.getMissingSkills());

        Score saved = scoreRepository.save(score);
        return mapToResponse(saved);
    }

    @Override
    public ScoreResponse getScoreForApplication(Long applicationId) {
        Score score = scoreRepository.findByApplicationId(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Score not found for application: " + applicationId));
        return mapToResponse(score);
    }

    private ScoreResponse mapToResponse(Score score) {
        return new ScoreResponse(
                score.getId(),
                score.getMatchScore(),
                score.getMatchedSkills(),
                score.getMissingSkills(),
                score.getScoredAt()
        );
    }
}
