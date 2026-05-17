package com.cg.hamilq.service;

import com.cg.hamilq.dto.response.ScoreResponse;

public interface ScoringService {

    ScoreResponse scoreApplication(Long applicationId);

    ScoreResponse getScoreForApplication(Long applicationId);
}
