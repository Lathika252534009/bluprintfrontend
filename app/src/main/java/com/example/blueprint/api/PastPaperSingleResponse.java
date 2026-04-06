package com.example.blueprint.api;

public class PastPaperSingleResponse {
    private String status;
    private PastPaper data;

    // Getters and setters
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public PastPaper getData() {
        return data;
    }

    public void setData(PastPaper data) {
        this.data = data;
    }
}