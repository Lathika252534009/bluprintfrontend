package com.example.blueprint.api;

public class Reply {
    private int id;
    private int user_id;
    private String content;
    private String username;
    private String likes_count;
    private boolean liked;

    // --- Safe Getter for Likes Count ---
    public int getLikes_countAsInt() {
        try {
            return Integer.parseInt(likes_count);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    // --- Standard Getters and Setters ---

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getUser_id() { return user_id; }
    public void setUser_id(int user_id) { this.user_id = user_id; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getLikes_count() { return likes_count; }
    public void setLikes_count(String likes_count) { this.likes_count = likes_count; }

    public boolean isLiked() { return liked; }
    public void setLiked(boolean liked) { this.liked = liked; }
}