package com.example.blueprint.api;

public class AddReplyRequest {

    private String content;

    public AddReplyRequest() {
    }

    public AddReplyRequest(String content) {
        this.content = content;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
