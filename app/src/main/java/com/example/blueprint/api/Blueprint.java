package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class Blueprint {
    @SerializedName("id")
    private int id;
    @SerializedName("title")
    private String title;
    @SerializedName("description")
    private String description;
    @SerializedName("file_path")
    private String filePath;
    @SerializedName("created_at")
    private String createdAt;
    @SerializedName("frequency")
    private String frequency;
    @SerializedName("important")
    private String important;
    @SerializedName("predicted")
    private String predicted;

    // Getters
    public int getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getFilePath() { return filePath; }
    public String getCreatedAt() { return createdAt; }
    public String getFrequency() { return frequency; }
    public String getImportant() { return important; }
    public String getPredicted() { return predicted; }

    // Setters
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    public void setImportant(String important) { this.important = important; }
    public void setPredicted(String predicted) { this.predicted = predicted; }
}
