package com.example.blueprint.api;

import java.util.Map;

public class UpdateProfileRequest {
    private String username;
    private String email;
    private String phone;
    private String institution;
    private String class_department;
    private String academic_year;
    private String bio;
    private String avatar_path;
    private Map<String, Object> preferences;

    public UpdateProfileRequest() {}

    public UpdateProfileRequest(String username, String email, String phone, String institution, String class_department, String academic_year, String bio, String avatar_path, Map<String, Object> preferences) {
        this.username = username;
        this.email = email;
        this.phone = phone;
        this.institution = institution;
        this.class_department = class_department;
        this.academic_year = academic_year;
        this.bio = bio;
        this.avatar_path = avatar_path;
        this.preferences = preferences;
    }

    // Getters and setters
    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getInstitution() {
        return institution;
    }

    public void setInstitution(String institution) {
        this.institution = institution;
    }

    public String getClass_department() {
        return class_department;
    }

    public void setClass_department(String class_department) {
        this.class_department = class_department;
    }

    public String getAcademic_year() {
        return academic_year;
    }

    public void setAcademic_year(String academic_year) {
        this.academic_year = academic_year;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getAvatar_path() {
        return avatar_path;
    }

    public void setAvatar_path(String avatar_path) {
        this.avatar_path = avatar_path;
    }

    public Map<String, Object> getPreferences() {
        return preferences;
    }

    public void setPreferences(Map<String, Object> preferences) {
        this.preferences = preferences;
    }
}