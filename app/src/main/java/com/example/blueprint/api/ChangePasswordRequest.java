package com.example.blueprint.api;

public class ChangePasswordRequest {
    private int user_id;
    private String current_password;
    private String new_password;
    private String confirm_password;

    public ChangePasswordRequest() {}

    public ChangePasswordRequest(int user_id, String current_password, String new_password, String confirm_password) {
        this.user_id = user_id;
        this.current_password = current_password;
        this.new_password = new_password;
        this.confirm_password = confirm_password;
    }

    public int getUser_id() {
        return user_id;
    }

    public void setUser_id(int user_id) {
        this.user_id = user_id;
    }

    public String getCurrent_password() {
        return current_password;
    }

    public void setCurrent_password(String current_password) {
        this.current_password = current_password;
    }

    public String getNew_password() {
        return new_password;
    }

    public void setNew_password(String new_password) {
        this.new_password = new_password;
    }

    public String getConfirm_password() {
        return confirm_password;
    }

    public void setConfirm_password(String confirm_password) {
        this.confirm_password = confirm_password;
    }
}