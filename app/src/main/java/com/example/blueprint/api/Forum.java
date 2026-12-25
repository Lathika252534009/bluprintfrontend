package com.example.blueprint.api;

import java.util.List;

public class Forum {
    private int id;
    private int user_id;
    private String title;
    private String content;
    private String username;
    private List<Reply> replies;
    private String likes_count;
    private String replies_count;
    private String view_count;
    private boolean liked;

    // --- Safe Getters for Counts (Returns 0 if parsing fails) ---
    public int getLikes_countAsInt() {
        try {
            return Integer.parseInt(likes_count);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public int getReplies_countAsInt() {
        try {
            return Integer.parseInt(replies_count);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public int getView_countAsInt() {
        try {
            return Integer.parseInt(view_count);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    // --- Standard Getters and Setters ---

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getUser_id() { return user_id; }
    public void setUser_id(int user_id) { this.user_id = user_id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public List<Reply> getReplies() { return replies; }
    public void setReplies(List<Reply> replies) { this.replies = replies; }

    public String getLikes_count() { return likes_count; }
    public void setLikes_count(String likes_count) { this.likes_count = likes_count; }

    public String getReplies_count() { return replies_count; }
    public void setReplies_count(String replies_count) { this.replies_count = replies_count; }

    public String getView_count() { return view_count; }
    public void setView_count(String view_count) { this.view_count = view_count; }

    public boolean isLiked() { return liked; }
    public void setLiked(boolean liked) { this.liked = liked; }
}