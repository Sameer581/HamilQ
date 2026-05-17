package com.cg.hamilq.dto.response;

import java.time.LocalDateTime;

public class ScoreResponse {

    private Long id;
    private Double matchScore;
    private String matchedSkills;
    private String missingSkills;
    private LocalDateTime scoredAt;

    public ScoreResponse() {}

    public ScoreResponse(Long id, Double matchScore, String matchedSkills,
                         String missingSkills, LocalDateTime scoredAt) {
        this.id = id;
        this.matchScore = matchScore;
        this.matchedSkills = matchedSkills;
        this.missingSkills = missingSkills;
        this.scoredAt = scoredAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }

    public String getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(String matchedSkills) { this.matchedSkills = matchedSkills; }

    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }

    public LocalDateTime getScoredAt() { return scoredAt; }
    public void setScoredAt(LocalDateTime scoredAt) { this.scoredAt = scoredAt; }
}
