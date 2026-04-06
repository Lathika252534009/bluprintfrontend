package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Patterns;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.SignupRequest;
import com.example.blueprint.api.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SignupActivity extends AppCompatActivity {

    private EditText usernameEditText;
    private EditText emailEditText;
    private EditText passwordEditText;
    private EditText phoneEditText;
    private EditText institutionEditText;
    private EditText classDepartmentEditText;
    private EditText academicYearEditText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_signup);

        usernameEditText = findViewById(R.id.username_edittext);
        emailEditText = findViewById(R.id.email_edittext);
        passwordEditText = findViewById(R.id.password_edittext);
        phoneEditText = findViewById(R.id.phone_edittext);
        institutionEditText = findViewById(R.id.institution_edittext);
        classDepartmentEditText = findViewById(R.id.class_department_edittext);
        academicYearEditText = findViewById(R.id.academic_year_edittext);

        Button signupButton = findViewById(R.id.signup_button);
        signupButton.setOnClickListener(v -> {
            if (validateInput()) {
                performSignup();
            } else {
                Toast.makeText(SignupActivity.this, "please fill all required field", Toast.LENGTH_SHORT).show();
            }
        });

        TextView loginPrompt = findViewById(R.id.login_prompt);
        loginPrompt.setOnClickListener(v -> {
            startActivity(new Intent(SignupActivity.this, LoginActivity.class));
            finish();
        });
    }

    private boolean validateInput() {
        String username = usernameEditText.getText().toString().trim();
        String email = emailEditText.getText().toString().trim();
        String password = passwordEditText.getText().toString().trim();
        String phone = phoneEditText.getText().toString().trim();
        String institution = institutionEditText.getText().toString().trim();
        String classDept = classDepartmentEditText.getText().toString().trim();
        String academicYear = academicYearEditText.getText().toString().trim();

        if (TextUtils.isEmpty(username)) {
            usernameEditText.setError("Username is required");
            return false;
        }

        if (TextUtils.isEmpty(email) || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            emailEditText.setError("Valid email address is required");
            return false;
        }

        if (TextUtils.isEmpty(password) || password.length() < 8) {
            passwordEditText.setError("Password must be at least 8 characters");
            return false;
        }

        if (!password.matches(".*[A-Z].*")) {
            passwordEditText.setError("Password must contain at least 1 uppercase letter");
            return false;
        }

        if (!password.matches(".*[0-9].*")) {
            passwordEditText.setError("Password must contain at least 1 number");
            return false;
        }

        if (!password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) {
            passwordEditText.setError("Password must contain at least 1 special character");
            return false;
        }

        if (TextUtils.isEmpty(phone) || !phone.matches("\\d{10}")) {
            phoneEditText.setError("Valid 10-digit phone number is required");
            return false;
        }

        if (TextUtils.isEmpty(institution)) {
            institutionEditText.setError("Institution is required");
            return false;
        }

        if (TextUtils.isEmpty(classDept)) {
            classDepartmentEditText.setError("Class or Department is required");
            return false;
        }

        if (TextUtils.isEmpty(academicYear)) {
            academicYearEditText.setError("Academic year is required");
            return false;
        }

        return true;
    }

    private void performSignup() {
        String username = usernameEditText.getText().toString().trim();
        String email = emailEditText.getText().toString().trim();
        String password = passwordEditText.getText().toString().trim();
        String phone = phoneEditText.getText().toString().trim();
        String institution = institutionEditText.getText().toString().trim();
        String classDept = classDepartmentEditText.getText().toString().trim();
        String academicYear = academicYearEditText.getText().toString().trim();

        ApiService apiService = RetrofitClient.getApiService();
        SignupRequest request = new SignupRequest(username, email, password, phone, institution, classDept, academicYear);
        Call<ApiResponse> call = apiService.signup(request);
        call.enqueue(new Callback<ApiResponse>() {
            @Override
            public void onResponse(Call<ApiResponse> call, Response<ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ApiResponse apiResponse = response.body();
                    if ("success".equals(apiResponse.getStatus())) {
                        // Save profile fields into user_session
                        SharedPreferences profilePrefs = getSharedPreferences("user_session", MODE_PRIVATE);
                        SharedPreferences.Editor profileEditor = profilePrefs.edit();
                        profileEditor.putString("username", username);
                        profileEditor.putString("email", email);
                        profileEditor.putString("phone", phone);
                        profileEditor.putString("institution", institution);
                        profileEditor.putString("class_department", classDept);
                        profileEditor.putString("academic_year", academicYear);
                        profileEditor.apply();

                        Toast.makeText(SignupActivity.this, "Sign up successful!", Toast.LENGTH_SHORT).show();
                        // Save user_id
                        if (apiResponse.getUser_id() != null) {
                            SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
                            prefs.edit().putInt("user_id", apiResponse.getUser_id()).apply();
                        }
                        startActivity(new Intent(SignupActivity.this, BlueprintActivity.class));
                        finish();
                    } else {
                        Toast.makeText(SignupActivity.this, apiResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(SignupActivity.this, "Signup failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ApiResponse> call, Throwable t) {
                Toast.makeText(SignupActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}