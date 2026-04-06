package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class PredictionResponse {

    @SerializedName("prediction")
    private String prediction;

    public String getPrediction() {
        return prediction;
    }
}
