package com.cg.hamilq.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "scores")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private Application application;

    @Column(nullable = false)
    private Double matchScore;          // 0.0 - 100.0

    @Column(columnDefinition = "TEXT")
    private String matchedSkills;       // comma-separated matched skills

    @Column(columnDefinition = "TEXT")
    private String missingSkills;       // comma-separated missing skills

    @Column(updatable = false)
    private LocalDateTime scoredAt;

    @PrePersist
    public void prePersist() {
        this.scoredAt = LocalDateTime.now();
    }

    // Constructors
    public Score() {}

    public Score(Application application, Double matchScore, String matchedSkills, String missingSkills) {
        this.application = application;
        this.matchScore = matchScore;
        this.matchedSkills = matchedSkills;
        this.missingSkills = missingSkills;
    }

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Application getApplication() { return application; }
    public void setApplication(Application application) { this.application = application; }

    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }

    public String getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(String matchedSkills) { this.matchedSkills = matchedSkills; }

    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }

    public LocalDateTime getScoredAt() { return scoredAt; }
}
