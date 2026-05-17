package com.cg.hamilq.ai;

public class AiScoringRequest {

    private String resumeText;
    private String jobDescription;
    private String requiredSkills;

    public AiScoringRequest() {}

    public AiScoringRequest(String resumeText, String jobDescription, String requiredSkills) {
        this.resumeText = resumeText;
        this.jobDescription = jobDescription;
        this.requiredSkills = requiredSkills;
    }

    public String getResumeText() { return resumeText; }
    public void setResumeText(String resumeText) { this.resumeText = resumeText; }

    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }

    public String getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(String requiredSkills) { this.requiredSkills = requiredSkills; }
}
