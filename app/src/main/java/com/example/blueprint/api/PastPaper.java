package com.example.blueprint.api;

public class PastPaper {
    private int id;
    private int user_id;
    private String file_name;
    private String file_path;
    private String analysis;
    private String uploaded_at;

    public PastPaper() {}

    public PastPaper(int id, int user_id, String file_name, String file_path, String analysis, String uploaded_at) {
        this.id = id;
        this.user_id = user_id;
        this.file_name = file_name;
        this.file_path = file_path;
        this.analysis = analysis;
        this.uploaded_at = uploaded_at;
    }

    // Getters and setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getUser_id() { return user_id; }
    public void setUser_id(int user_id) { this.user_id = user_id; }

    public String getFile_name() { return file_name; }
    public void setFile_name(String file_name) { this.file_name = file_name; }

    public String getFile_path() { return file_path; }
    public void setFile_path(String file_path) { this.file_path = file_path; }

    public String getAnalysis() { return analysis; }
    public void setAnalysis(String analysis) { this.analysis = analysis; }

    public String getUploaded_at() { return uploaded_at; }
    public void setUploaded_at(String uploaded_at) { this.uploaded_at = uploaded_at; }
}