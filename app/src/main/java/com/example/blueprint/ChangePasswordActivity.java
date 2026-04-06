package com.example.blueprint;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.InputType;
import android.text.TextUtils;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.ChangePasswordRequest;
import com.example.blueprint.api.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ChangePasswordActivity extends AppCompatActivity {

    private boolean currentPasswordVisible = false;
    private boolean newPasswordVisible = false;
    private boolean confirmPasswordVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_change_password);

        final EditText currentPasswordEdit = findViewById(R.id.current_password_edittext);
        final EditText newPasswordEdit = findViewById(R.id.new_password_edittext);
        final EditText confirmPasswordEdit = findViewById(R.id.confirm_new_password_edittext);

        final ImageView currentPasswordToggle = findViewById(R.id.current_password_toggle);
        final ImageView newPasswordToggle = findViewById(R.id.new_password_toggle);
        final ImageView confirmPasswordToggle = findViewById(R.id.confirm_password_toggle);

        // Toggle current password visibility
        currentPasswordToggle.setOnClickListener(v -> {
            currentPasswordVisible = !currentPasswordVisible;
            updatePasswordVisibility(currentPasswordEdit, currentPasswordVisible);
        });

        // Toggle new password visibility
        newPasswordToggle.setOnClickListener(v -> {
            newPasswordVisible = !newPasswordVisible;
            updatePasswordVisibility(newPasswordEdit, newPasswordVisible);
        });

        // Toggle confirm password visibility
        confirmPasswordToggle.setOnClickListener(v -> {
            confirmPasswordVisible = !confirmPasswordVisible;
            updatePasswordVisibility(confirmPasswordEdit, confirmPasswordVisible);
        });

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
        findViewById(R.id.cancel_button).setOnClickListener(v -> finish());
        findViewById(R.id.update_password_button).setOnClickListener(v -> {
            String currentPassword = currentPasswordEdit.getText().toString().trim();
            String newPassword = newPasswordEdit.getText().toString().trim();
            String confirmPassword = confirmPasswordEdit.getText().toString().trim();

            // Validation
            if (TextUtils.isEmpty(currentPassword)) {
                currentPasswordEdit.setError("Current password is required");
                return;
            }
            if (TextUtils.isEmpty(newPassword) || newPassword.length() < 6) {
                newPasswordEdit.setError("New password must be at least 6 characters");
                return;
            }
            if (!newPassword.equals(confirmPassword)) {
                confirmPasswordEdit.setError("Passwords do not match");
                return;
            }

            // Get user ID from SharedPreferences
            SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
            int userId = prefs.getInt("user_id", -1);

            if (userId == -1) {
                Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
                return;
            }

            // Call API
            changePassword(userId, currentPassword, newPassword, confirmPassword);
        });
    }

    private void changePassword(int userId, String currentPassword, String newPassword, String confirmPassword) {
        ApiService apiService = RetrofitClient.getApiService();
        ChangePasswordRequest request = new ChangePasswordRequest(userId, currentPassword, newPassword, confirmPassword);

        Call<ApiResponse> call = apiService.changePassword(request);
        call.enqueue(new Callback<ApiResponse>() {
            @Override
            public void onResponse(Call<ApiResponse> call, Response<ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ApiResponse apiResponse = response.body();
                    if ("success".equals(apiResponse.getStatus())) {
                        Toast.makeText(ChangePasswordActivity.this, "Password updated successfully!", Toast.LENGTH_SHORT).show();
                        finish();
                    } else {
                        Toast.makeText(ChangePasswordActivity.this, apiResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(ChangePasswordActivity.this, "Failed to update password", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ApiResponse> call, Throwable t) {
                Toast.makeText(ChangePasswordActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
    private void updatePasswordVisibility(EditText editText, boolean isVisible) {
        if (isVisible) {
            editText.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
        } else {
            editText.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        }
        // Move cursor to end after changing input type
        editText.setSelection(editText.getText().length());
    }
}
