package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.widget.EditText;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.DeleteAccountRequest;
import com.example.blueprint.api.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SettingsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        RetrofitClient.init(this);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        findViewById(R.id.change_password_button).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(SettingsActivity.this, ChangePasswordActivity.class));
            }
        });

        findViewById(R.id.data_management_button).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(SettingsActivity.this, DataManagementActivity.class));
            }
        });

        findViewById(R.id.privacy_policy_button).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(SettingsActivity.this, PrivacyPolicyActivity.class));
            }
        });

        findViewById(R.id.help_center_button).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(SettingsActivity.this, HelpCenterActivity.class));
            }
        });

        findViewById(R.id.about_us_button).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                startActivity(new Intent(SettingsActivity.this, AboutActivity.class));
            }
        });

        findViewById(R.id.logout_button_settings).setOnClickListener(v -> {
            getSharedPreferences("user_session", MODE_PRIVATE).edit().clear().apply();
            Intent intent = new Intent(SettingsActivity.this, LoginActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
        });

        View deleteBtn = findViewById(R.id.delete_account_button_settings);
        if (deleteBtn != null) {
            deleteBtn.setOnClickListener(v -> showDeleteAccountDialog());
        }
    }

    private void showDeleteAccountDialog() {
        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", 0);
        if (userId <= 0) {
            Toast.makeText(this, "You must be logged in to delete your account.", Toast.LENGTH_SHORT).show();
            return;
        }

        final EditText passwordInput = new EditText(this);
        passwordInput.setHint("Enter your current password");
        passwordInput.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        int pad = (int) (16 * getResources().getDisplayMetrics().density);
        passwordInput.setPadding(pad, pad, pad, pad);

        new AlertDialog.Builder(this)
                .setTitle("Delete Account Permanently")
                .setMessage("This permanently removes your account, profile, scans, blueprints, past papers, schedules, and forum posts. This action cannot be undone.")
                .setView(passwordInput)
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Delete Account", (dialog, which) -> {
                    String password = passwordInput.getText().toString();
                    if (password.isEmpty()) {
                        Toast.makeText(SettingsActivity.this, "Password is required to delete your account.", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    performDeleteAccount(userId, password);
                })
                .show();
    }

    private void performDeleteAccount(int userId, String password) {
        ApiService api = RetrofitClient.getApiService();
        api.deleteAccount(String.valueOf(userId), new DeleteAccountRequest(userId, password))
                .enqueue(new Callback<ApiResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                        if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                            getSharedPreferences("user_session", MODE_PRIVATE).edit().clear().apply();
                            getSharedPreferences("app_prefs", MODE_PRIVATE).edit().clear().apply();
                            Toast.makeText(SettingsActivity.this, "Your account has been permanently deleted.", Toast.LENGTH_LONG).show();
                            Intent intent = new Intent(SettingsActivity.this, LoginActivity.class);
                            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                            startActivity(intent);
                            finish();
                        } else {
                            String msg = (response.body() != null && response.body().getMessage() != null)
                                    ? response.body().getMessage()
                                    : "Could not delete account. Please verify your password.";
                            Toast.makeText(SettingsActivity.this, msg, Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                        Toast.makeText(SettingsActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_LONG).show();
                    }
                });
    }
}
