package com.cg.hamilq.ai;

public class AiScoringResult {

    private Double matchScore;
    private String matchedSkills;
    private String missingSkills;

    public AiScoringResult() {}

    public AiScoringResult(Double matchScore, String matchedSkills, String missingSkills) {
        this.matchScore = matchScore;
        this.matchedSkills = matchedSkills;
        this.missingSkills = missingSkills;
    }

    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }

    public String getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(String matchedSkills) { this.matchedSkills = matchedSkills; }

    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }
}
