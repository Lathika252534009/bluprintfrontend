package com.example.blueprint.api;

public class SignupRequest {
    private String username;
    private String email;
    private String password;
    private String phone;
    private String institution;
    private String class_department;
    private String academic_year;

    public SignupRequest() {}

    public SignupRequest(String username, String email, String password, String phone, String institution, String class_department, String academic_year) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.institution = institution;
        this.class_department = class_department;
        this.academic_year = academic_year;
    }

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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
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
}