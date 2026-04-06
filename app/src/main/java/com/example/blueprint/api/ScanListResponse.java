package com.example.blueprint.api;

import java.util.List;

// CORRECTED: This class now correctly uses ScannedText
public class ScanListResponse extends ApiResponse {
    private List<ScannedText> data;

    public List<ScannedText> getData() {
        return data;
    }
}
