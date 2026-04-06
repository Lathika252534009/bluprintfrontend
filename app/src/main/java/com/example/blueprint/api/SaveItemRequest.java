package com.example.blueprint.api;

public class SaveItemRequest {
    private String item_type;
    private int item_id;

    public SaveItemRequest() {}

    public SaveItemRequest(String item_type, int item_id) {
        this.item_type = item_type;
        this.item_id = item_id;
    }

    public String getItem_type() {
        return item_type;
    }

    public void setItem_type(String item_type) {
        this.item_type = item_type;
    }

    public int getItem_id() {
        return item_id;
    }

    public void setItem_id(int item_id) {
        this.item_id = item_id;
    }
}