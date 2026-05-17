package com.cg.hamilq.dto.response;

import java.time.LocalDateTime;

public class JobResponse {

    private Long id;
    private String title;
    private String description;
    private String location;
    private String requiredSkills;
    private boolean active;
    private LocalDateTime postedAt;
    private String postedByName;

    public JobResponse() {}

    public JobResponse(Long id, String title, String description, String location,
                       String requiredSkills, boolean active, LocalDateTime postedAt, String postedByName) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.location = location;
        this.requiredSkills = requiredSkills;
        this.active = active;
        this.postedAt = postedAt;
        this.postedByName = postedByName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(String requiredSkills) { this.requiredSkills = requiredSkills; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getPostedAt() { return postedAt; }
    public void setPostedAt(LocalDateTime postedAt) { this.postedAt = postedAt; }

    public String getPostedByName() { return postedByName; }
    public void setPostedByName(String postedByName) { this.postedByName = postedByName; }
}
