package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class SavedItem {

    @SerializedName("id")
    private int id;

    @SerializedName("item_type")
    private String itemType;

    @SerializedName("item_title")
    private String itemTitle;

    @SerializedName("item_id")
    private int itemId;

    @SerializedName("file_url")
    private String fileUrl;

    @SerializedName(value = "saved_at", alternate = {"created_at"})
    private String createdAt;

    @SerializedName("frequency")
    private String frequency;

    @SerializedName("important")
    private String important;

    @SerializedName("predicted")
    private String predicted;

    // Getters
    public int getId() {
        return id;
    }

    public String getItemType() {
        return itemType;
    }

    public String getItemTitle() {
        return itemTitle;
    }

    public int getItemId() {
        return itemId;
    }

    public String getFileUrl() {
        return fileUrl;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public String getFrequency() {
        return frequency;
    }

    public String getImportant() {
        return important;
    }

    public String getPredicted() {
        return predicted;
    }
}
