package com.example.blueprint.api;

import com.google.gson.annotations.SerializedName;

public class ProfileData {

    @SerializedName("username")
    private String username;
    @SerializedName("email")
    private String email;
    @SerializedName("phone")
    private String phone;
    @SerializedName("institution")
    private String institution;
    @SerializedName("class_department")
    private String class_department;
    @SerializedName("academic_year")
    private String academic_year;
    @SerializedName("bio")
    private String bio;
    @SerializedName("avatar_path")
    private String avatar_path;
    @SerializedName("blueprint_count")
    private int blueprint_count;
    @SerializedName("scan_count")
    private int scan_count;
    @SerializedName("days_active")
    private int days_active;

    // Getters
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getInstitution() { return institution; }
    public String getClass_department() { return class_department; }
    public String getAcademic_year() { return academic_year; }
    public String getBio() { return bio; }
    public String getAvatar_path() { return avatar_path; }
    public int getBlueprint_count() { return blueprint_count; }
    public int getScan_count() { return scan_count; }
    public int getDays_active() { return days_active; }
}
