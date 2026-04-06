package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class FrequentResponse {

    @SerializedName("question")
    private String question;

    @SerializedName("frequency")
    private int frequency;

    public String getQuestion() {
        return question;
    }

    public int getFrequency() {
        return frequency;
    }
}
