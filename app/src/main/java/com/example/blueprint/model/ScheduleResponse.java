package com.example.blueprint.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class ScheduleResponse {

    @SerializedName("status")
    private String status;

    @SerializedName("data")
    private List<Schedule> data;

    public String getStatus() {
        return status;
    }

    public List<Schedule> getData() {
        return data;
    }
}
