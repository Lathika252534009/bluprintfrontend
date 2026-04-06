package com.example.blueprint.api;

// CORRECTED: This class now correctly uses ProfileData
public class ProfileResponse extends ApiResponse {
    private ProfileData data;
    public ProfileData getData() { return data; }
}
