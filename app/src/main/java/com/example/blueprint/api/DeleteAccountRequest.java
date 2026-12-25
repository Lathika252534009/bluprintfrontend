package com.example.blueprint.api;

public class DeleteAccountRequest {
    public int user_id;
    public String password;

    public DeleteAccountRequest(int user_id, String password) {
        this.user_id = user_id;
        this.password = password;
    }
}
