package com.example.blueprint.api;

import java.util.List;

public class ScheduleResponse {
    private String status;
    private List<ScheduleItem> data;

    public String getStatus() { return status; }
    public List<ScheduleItem> getData() { return data; }
}