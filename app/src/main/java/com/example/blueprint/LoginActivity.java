package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Log;
import android.util.Patterns;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.LoginRequest;
import com.example.blueprint.api.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {

    private EditText emailEditText;
    private EditText passwordEditText;
    private Button loginButton;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        emailEditText = findViewById(R.id.email_edittext);
        passwordEditText = findViewById(R.id.password_edittext);


        loginButton = findViewById(R.id.login_button);
        // Always allow the user to attempt login; we'll validate credentials on click.
        loginButton.setEnabled(true);

        loginButton.setOnClickListener(v -> {
            if (validateInput()) {
                performLogin();
            } else {
                // validateInput already showed the required message
            }
        });

        TextView forgotPasswordLink = findViewById(R.id.forgot_password);
        if (forgotPasswordLink != null) {
            forgotPasswordLink.setOnClickListener(v ->
                    Toast.makeText(LoginActivity.this, "Password reset via email is not available yet. Please contact support or change your password in Settings.", Toast.LENGTH_LONG).show()
            );
        }

        TextView signupPrompt = findViewById(R.id.signup_prompt);
        signupPrompt.setOnClickListener(v -> {
            startActivity(new Intent(LoginActivity.this, SignupActivity.class));
            finish();
        });
    }

    private boolean validateInput() {
        String email = emailEditText.getText().toString().trim();
        String password = passwordEditText.getText().toString().trim();

        if (TextUtils.isEmpty(email) || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            emailEditText.setError("Valid email address is required");
            Toast.makeText(this, "please fill all required field", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (TextUtils.isEmpty(password)) {
            passwordEditText.setError("Password is required");
            Toast.makeText(this, "please fill all required field", Toast.LENGTH_SHORT).show();
            return false;
        }

        return true;
    }

    private void performLogin() {
        String email = emailEditText.getText().toString().trim();
        String password = passwordEditText.getText().toString().trim();

        ApiService apiService = RetrofitClient.getApiService();
        LoginRequest request = new LoginRequest(email, password);
        Call<ApiResponse> call = apiService.login(request);
        call.enqueue(new Callback<ApiResponse>() {
            @Override
            public void onResponse(Call<ApiResponse> call, Response<ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ApiResponse apiResponse = response.body();
                    if ("success".equals(apiResponse.getStatus())) {
                        Toast.makeText(LoginActivity.this, "Login successful!", Toast.LENGTH_SHORT).show();
                        // Save user_id
                        if (apiResponse.getUser_id() != null) {
                            SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
                            SharedPreferences.Editor editor = prefs.edit();
                            editor.putInt("user_id", apiResponse.getUser_id());

                            // Update days active if it's a new day
                            String today = java.text.DateFormat.getDateInstance().format(new java.util.Date());
                            String lastLoginDate = prefs.getString("last_login_date", "");
                            Log.d("LoginActivity", "Today: " + today + ", Last login: " + lastLoginDate);
                            if (!today.equals(lastLoginDate)) {
                                int currentDays = prefs.getInt("local_days_active", 0);
                                int newDays = currentDays + 1;
                                editor.putInt("local_days_active", newDays);
                                editor.putString("last_login_date", today);
                                Log.d("LoginActivity", "Days active incremented from " + currentDays + " to " + newDays);
                            } else {
                                Log.d("LoginActivity", "Same day login, days active not incremented");
                            }

                            boolean saved = editor.commit();
                            Log.d("LoginActivity", "Login data saved: " + saved);
                        }
                        startActivity(new Intent(LoginActivity.this, BlueprintActivity.class));
                        finish();
                    } else {
                        Toast.makeText(LoginActivity.this, apiResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(LoginActivity.this, "Login failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ApiResponse> call, Throwable t) {
                Toast.makeText(LoginActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
