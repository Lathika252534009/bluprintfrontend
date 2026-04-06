package com.example.blueprint.api;

// This class is used for updating the status of a single schedule item
public class ScheduleRequest {
    private int user_id;
    private int schedule_id;
    private boolean is_completed;

    public ScheduleRequest(int userId, int scheduleId, boolean isCompleted) {
        this.user_id = userId;
        this.schedule_id = scheduleId;
        this.is_completed = isCompleted;
    }
}
