package com.example.blueprint.model;

import com.google.gson.annotations.SerializedName;

public class Schedule {
    @SerializedName("id")
    private int id;
    @SerializedName("start_time")
    private String startTime;
    @SerializedName("end_time")
    private String endTime;
    @SerializedName("activity")
    private String activity;
    @SerializedName("description")
    private String description;
    @SerializedName("is_completed")
    private boolean isCompleted;

    public int getId() { return id; }
    public String getStartTime() { return startTime; }
    public String getEndTime() { return endTime; }
    public String getActivity() { return activity; }
    public String getDescription() { return description; }
    public boolean isCompleted() { return isCompleted; }
    public void setCompleted(boolean completed) { isCompleted = completed; }
}