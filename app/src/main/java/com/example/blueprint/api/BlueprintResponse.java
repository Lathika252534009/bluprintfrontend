package com.example.blueprint.api;

public class BlueprintResponse extends ApiResponse {
    private Blueprint data;

    public BlueprintResponse() {}

    public BlueprintResponse(String status, String message, Blueprint data) {
        setStatus(status);
        setMessage(message);
        this.data = data;
    }

    public Blueprint getData() {
        return data;
    }

    public void setData(Blueprint data) {
        this.data = data;
    }
}