package com.example.blueprint.api;

import java.util.List;

public class ForumListResponse extends ApiResponse {
    private List<Forum> data;
    public List<Forum> getData() { return data; }
}
