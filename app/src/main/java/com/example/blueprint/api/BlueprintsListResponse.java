package com.example.blueprint.api;

import java.util.List;

public class BlueprintsListResponse {
    private String status;
    private List<Blueprint> data;

    // Getters and setters
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<Blueprint> getData() { return data; }
    public void setData(List<Blueprint> data) { this.data = data; }
}