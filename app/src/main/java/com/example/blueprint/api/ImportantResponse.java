package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class ImportantResponse {

    @SerializedName("question")
    private String question;

    @SerializedName("importance_score")
    private float importanceScore;

    public String getQuestion() {
        return question;
    }

    public float getImportanceScore() {
        return importanceScore;
    }
}
