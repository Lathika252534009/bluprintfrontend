package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.CreateForumRequest;
import com.example.blueprint.api.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class NewDiscussionActivity extends AppCompatActivity {

    private EditText titleEditText;
    private EditText contentEditText;
    private CheckBox termsCheckbox;
    private TextView postButton;

    private ApiService apiService;
    private SharedPreferences sessionPrefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_new_discussion);

        // *** CORRECTED IDs TO MATCH XML LAYOUT ***
        titleEditText = findViewById(R.id.discussion_title_edittext);
        contentEditText = findViewById(R.id.discussion_content_edittext);
        termsCheckbox = findViewById(R.id.terms_checkbox);
        postButton = findViewById(R.id.post_button);

        apiService = RetrofitClient.getApiService();
        sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        postButton.setOnClickListener(v -> {
            String title = titleEditText.getText().toString().trim();
            String content = contentEditText.getText().toString().trim();

            if (title.isEmpty() || content.isEmpty()) {
                Toast.makeText(this, "Title and content cannot be empty", Toast.LENGTH_SHORT).show();
                return;
            }
            if (termsCheckbox != null && !termsCheckbox.isChecked()) {
                Toast.makeText(this, "Please accept the Community Guidelines before posting.", Toast.LENGTH_SHORT).show();
                return;
            }

            createNewDiscussion(title, content);
        });
    }

    private void createNewDiscussion(String title, String content) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "You must be logged in to post", Toast.LENGTH_SHORT).show();
            return;
        }

        CreateForumRequest request = new CreateForumRequest(title, content);

        apiService.createForum(String.valueOf(userId), "", request)
                .enqueue(new Callback<ApiResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                        if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                            Toast.makeText(NewDiscussionActivity.this, "Discussion posted!", Toast.LENGTH_SHORT).show();
                            setResult(RESULT_OK);
                            finish(); 
                        } else {
                            Toast.makeText(NewDiscussionActivity.this, "Failed to post discussion", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                        Toast.makeText(NewDiscussionActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
    }
}