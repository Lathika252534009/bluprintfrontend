package com.example.blueprint.api;

import java.util.List;

public class BlueprintListResponse extends ApiResponse {
    private List<Blueprint> data;
    public List<Blueprint> getData() { return data; }
}
