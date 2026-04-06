package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class SavedItemsResponse extends ApiResponse {

    @SerializedName("data")
    private List<SavedItem> data;

    public List<SavedItem> getData() {
        return data;
    }
}
