package com.cg.hamilq.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
public class AiScoringClient {

    private final RestTemplate restTemplate;

    @Value("${hamilq.ai.scoring-service-url}")
    private String scoringServiceUrl;

    public AiScoringClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    /**
     * Calls the Python AI scoring microservice.
     * Falls back to a keyword-based score if the service is unavailable.
     */
    public AiScoringResult getScore(String resumeText, String jobDescription, String requiredSkills) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            AiScoringRequest payload = new AiScoringRequest(resumeText, jobDescription, requiredSkills);
            HttpEntity<AiScoringRequest> request = new HttpEntity<>(payload, headers);

            ResponseEntity<AiScoringResult> response =
                    restTemplate.postForEntity(scoringServiceUrl, request, AiScoringResult.class);

            return response.getBody();

        } catch (RestClientException e) {
            // Fallback: simple keyword-match scoring when Python service is unavailable
            return fallbackScore(resumeText, requiredSkills);
        }
    }

    private AiScoringResult fallbackScore(String resumeText, String requiredSkills) {
        if (resumeText == null || requiredSkills == null) {
            return new AiScoringResult(0.0, "", requiredSkills);
        }

        String resumeLower = resumeText.toLowerCase();
        String[] skills = requiredSkills.split("[,\\s]+");

        StringBuilder matched = new StringBuilder();
        StringBuilder missing = new StringBuilder();
        int matchCount = 0;

        for (String skill : skills) {
            String trimmed = skill.trim().toLowerCase();
            if (!trimmed.isEmpty()) {
                if (resumeLower.contains(trimmed)) {
                    if (!matched.isEmpty()) matched.append(", ");
                    matched.append(skill.trim());
                    matchCount++;
                } else {
                    if (!missing.isEmpty()) missing.append(", ");
                    missing.append(skill.trim());
                }
            }
        }

        double score = skills.length > 0
                ? Math.round((matchCount * 100.0 / skills.length) * 10.0) / 10.0
                : 0.0;

        return new AiScoringResult(score, matched.toString(), missing.toString());
    }
}
