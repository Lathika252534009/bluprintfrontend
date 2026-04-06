package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class Scan {

    @SerializedName("id")
    private int id;

    // The JSON from the server has a field named "content",
    // so we map it to our textContent field.
    @SerializedName("content")
    private String textContent;

    @SerializedName("created_at")
    private String createdAt;

    // Getters
    public int getId() {
        return id;
    }

    public String getTextContent() {
        return textContent;
    }

    public String getCreatedAt() {
        return createdAt;
    }
}
