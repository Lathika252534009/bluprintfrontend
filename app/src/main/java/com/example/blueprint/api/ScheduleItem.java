package com.example.blueprint.api;

public class ScheduleItem {
    private String start_time;
    private String end_time;
    private String activity;
    private String description;

    public ScheduleItem(String start_time, String end_time, String activity, String description) {
        this.start_time = start_time;
        this.end_time = end_time;
        this.activity = activity;
        this.description = description;
    }

    public String getStartTime() { return start_time; }
    public String getEndTime() { return end_time; }
    public String getActivity() { return activity; }
    public String getDescription() { return description; }
}