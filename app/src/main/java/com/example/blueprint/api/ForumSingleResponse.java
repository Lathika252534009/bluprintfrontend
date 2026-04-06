package com.example.blueprint.api;

public class ForumSingleResponse {
    private String status;
    private String message;
    private Forum data;

    public ForumSingleResponse() {}

    public ForumSingleResponse(String status, String message, Forum data) {
        this.status = status;
        this.message = message;
        this.data = data;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Forum getData() {
        return data;
    }

    public void setData(Forum data) {
        this.data = data;
    }
}