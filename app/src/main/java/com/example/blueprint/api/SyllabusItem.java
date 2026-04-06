package com.example.blueprint.api;

public class SyllabusItem {
    private int id;
    private int user_id;
    private String file_name;
    private String file_path;
    private String syllabus_text;
    private String frequency_analysis;
    private String important_analysis;
    private String predicted_analysis;
    private String uploaded_at;

    public SyllabusItem(int id, int user_id, String file_name, String file_path,
                       String syllabus_text, String frequency_analysis,
                       String important_analysis, String predicted_analysis, String uploaded_at) {
        this.id = id;
        this.user_id = user_id;
        this.file_name = file_name;
        this.file_path = file_path;
        this.syllabus_text = syllabus_text;
        this.frequency_analysis = frequency_analysis;
        this.important_analysis = important_analysis;
        this.predicted_analysis = predicted_analysis;
        this.uploaded_at = uploaded_at;
    }

    // Getters
    public int getId() { return id; }
    public int getUserId() { return user_id; }
    public String getFileName() { return file_name; }
    public String getFilePath() { return file_path; }
    public String getSyllabusText() { return syllabus_text; }
    public String getFrequencyAnalysis() { return frequency_analysis; }
    public String getImportantAnalysis() { return important_analysis; }
    public String getPredictedAnalysis() { return predicted_analysis; }
    public String getUploadedAt() { return uploaded_at; }

    // Setters
    public void setId(int id) { this.id = id; }
    public void setUserId(int user_id) { this.user_id = user_id; }
    public void setFileName(String file_name) { this.file_name = file_name; }
    public void setFilePath(String file_path) { this.file_path = file_path; }
    public void setSyllabusText(String syllabus_text) { this.syllabus_text = syllabus_text; }
    public void setFrequencyAnalysis(String frequency_analysis) { this.frequency_analysis = frequency_analysis; }
    public void setImportantAnalysis(String important_analysis) { this.important_analysis = important_analysis; }
    public void setPredictedAnalysis(String predicted_analysis) { this.predicted_analysis = predicted_analysis; }
    public void setUploadedAt(String uploaded_at) { this.uploaded_at = uploaded_at; }
}