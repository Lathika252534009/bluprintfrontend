package com.example.blueprint.api;

public class CreateBlueprintRequest {
    private String title;
    private String description;

    public CreateBlueprintRequest(String title, String description) {
        this.title = title;
        this.description = description;
    }

    // Getters and setters
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}