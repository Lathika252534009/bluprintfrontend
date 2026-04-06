package com.example.blueprint.api;

import java.util.List;

public class PastPapersListResponse {
    private String status;
    private List<PastPaper> data;

    // Getters and setters
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<PastPaper> getData() {
        return data;
    }

    public void setData(List<PastPaper> data) {
        this.data = data;
    }
}