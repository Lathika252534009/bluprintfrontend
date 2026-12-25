package com.example.blueprint.api;

public class ModerationRequest {
    public String action;
    public String target_type;
    public Integer target_id;
    public String reason;
    public Integer blocked_user_id;

    public static ModerationRequest report(String targetType, int targetId, String reason) {
        ModerationRequest req = new ModerationRequest();
        req.action = "report";
        req.target_type = targetType;
        req.target_id = targetId;
        req.reason = reason;
        return req;
    }

    public static ModerationRequest block(int blockedUserId) {
        ModerationRequest req = new ModerationRequest();
        req.action = "block";
        req.blocked_user_id = blockedUserId;
        return req;
    }
}
