package com.example.blueprint.api;

public class BlueprintItem {
    private int id;
    private int blueprint_id;
    private String item_name;
    private String description;
    private String created_at;

    // Getters and setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getBlueprintId() { return blueprint_id; }
    public void setBlueprintId(int blueprint_id) { this.blueprint_id = blueprint_id; }

    public String getItemName() { return item_name; }
    public void setItemName(String item_name) { this.item_name = item_name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCreatedAt() { return created_at; }
    public void setCreatedAt(String created_at) { this.created_at = created_at; }
}