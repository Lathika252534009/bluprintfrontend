package com.example.blueprint.api;

public class GenerateBlueprintResponse {
    private String status;
    private String message;
    private int blueprint_id;
    private BlueprintData data;

    public static class BlueprintData {
        private String frequency;
        private String important;
        private String predicted;

        // Getters and setters
        public String getFrequency() { return frequency; }
        public void setFrequency(String frequency) { this.frequency = frequency; }

        public String getImportant() { return important; }
        public void setImportant(String important) { this.important = important; }

        public String getPredicted() { return predicted; }
        public void setPredicted(String predicted) { this.predicted = predicted; }
    }

    // Getters and setters
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public int getBlueprintId() { return blueprint_id; }
    public void setBlueprintId(int blueprint_id) { this.blueprint_id = blueprint_id; }

    public BlueprintData getData() { return data; }
    public void setData(BlueprintData data) { this.data = data; }
}