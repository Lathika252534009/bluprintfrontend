package com.example.blueprint.api;

import java.util.List;

public class SyllabusListResponse {
    private String status;
    private List<SyllabusItem> data;
    private String message;

    public SyllabusListResponse(String status, List<SyllabusItem> data, String message) {
        this.status = status;
        this.data = data;
        this.message = message;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<SyllabusItem> getData() {
        return data;
    }

    public void setData(List<SyllabusItem> data) {
        this.data = data;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}