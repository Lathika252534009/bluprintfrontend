package com.example.blueprint.api;

import java.util.List;

public class SaveScheduleRequest {
    private String type;
    private List<ScheduleItem> data;

    public SaveScheduleRequest(String type, List<ScheduleItem> data) {
        this.type = type;
        this.data = data;
    }

    public String getType() { return type; }
    public List<ScheduleItem> getData() { return data; }
}