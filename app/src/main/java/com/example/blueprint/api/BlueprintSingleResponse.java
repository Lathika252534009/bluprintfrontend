package com.example.blueprint.api;

public class BlueprintSingleResponse {
    private String status;
    private Blueprint data;

    // Getters and setters
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Blueprint getData() { return data; }
    public void setData(Blueprint data) { this.data = data; }
}