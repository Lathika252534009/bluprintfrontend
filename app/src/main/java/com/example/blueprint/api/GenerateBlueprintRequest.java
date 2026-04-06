package com.example.blueprint.api;

public class GenerateBlueprintRequest {
    private int user_id;

    public GenerateBlueprintRequest(int user_id) {
        this.user_id = user_id;
    }

    public int getUser_id() {
        return user_id;
    }

    public void setUser_id(int user_id) {
        this.user_id = user_id;
    }
}