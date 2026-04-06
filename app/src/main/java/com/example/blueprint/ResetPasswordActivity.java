package com.example.blueprint;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ResetPasswordActivity extends AppCompatActivity {

    private EditText newPasswordEditText;
    private EditText confirmPasswordEditText;
    private Button resetPasswordButton;
    private ImageButton backButton;
    private TextView backToLogin;
    private ImageView newPasswordToggle;
    private ImageView confirmPasswordToggle;
    private boolean newPasswordVisible = false;
    private boolean confirmPasswordVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_reset_password);

        newPasswordEditText = findViewById(R.id.new_password_edittext);
        confirmPasswordEditText = findViewById(R.id.confirm_password_edittext);
        resetPasswordButton = findViewById(R.id.reset_password_button);
        backButton = findViewById(R.id.back_button);
        backToLogin = findViewById(R.id.back_to_login);
        newPasswordToggle = findViewById(R.id.new_password_toggle);
        confirmPasswordToggle = findViewById(R.id.confirm_password_toggle);

        // Get email from intent
        String email = getIntent().getStringExtra("email");

        // Toggle password visibility for new password
        newPasswordToggle.setOnClickListener(v -> {
            togglePasswordVisibility(newPasswordEditText, newPasswordToggle);
        });

        // Toggle password visibility for confirm password
        confirmPasswordToggle.setOnClickListener(v -> {
            togglePasswordVisibility(confirmPasswordEditText, confirmPasswordToggle);
        });

        resetPasswordButton.setOnClickListener(v -> {
            String newPassword = newPasswordEditText.getText().toString().trim();
            String confirmPassword = confirmPasswordEditText.getText().toString().trim();
            
            if (validatePasswords(newPassword, confirmPassword)) {
                // Reset password success
                Toast.makeText(ResetPasswordActivity.this, "Password reset successfully!", Toast.LENGTH_SHORT).show();
                // Navigate back to login
                startActivity(new Intent(ResetPasswordActivity.this, LoginActivity.class));
                finish();
            }
        });

        backButton.setOnClickListener(v -> {
            onBackPressed();
        });

        backToLogin.setOnClickListener(v -> {
            startActivity(new Intent(ResetPasswordActivity.this, LoginActivity.class));
            finish();
        });
    }

    private boolean validatePasswords(String newPassword, String confirmPassword) {
        if (TextUtils.isEmpty(newPassword)) {
            newPasswordEditText.setError("Password is required");
            Toast.makeText(this, "Please enter a new password", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (newPassword.length() < 8) {
            newPasswordEditText.setError("Password must be at least 8 characters");
            Toast.makeText(this, "Password must be at least 8 characters long", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (!newPassword.matches(".*[A-Z].*")) {
            newPasswordEditText.setError("Password must contain at least 1 uppercase letter");
            Toast.makeText(this, "Password must contain at least 1 uppercase letter", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (!newPassword.matches(".*[0-9].*")) {
            newPasswordEditText.setError("Password must contain at least 1 number");
            Toast.makeText(this, "Password must contain at least 1 number", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (!newPassword.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) {
            newPasswordEditText.setError("Password must contain at least 1 special character");
            Toast.makeText(this, "Password must contain at least 1 special character", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (TextUtils.isEmpty(confirmPassword)) {
            confirmPasswordEditText.setError("Please confirm your password");
            Toast.makeText(this, "Please confirm your password", Toast.LENGTH_SHORT).show();
            return false;
        }

        if (!newPassword.equals(confirmPassword)) {
            confirmPasswordEditText.setError("Passwords do not match");
            Toast.makeText(this, "Passwords do not match", Toast.LENGTH_SHORT).show();
            return false;
        }

        return true;
    }

    private void togglePasswordVisibility(EditText editText, ImageView toggleButton) {
        if (editText.getId() == R.id.new_password_edittext) {
            newPasswordVisible = !newPasswordVisible;
            if (newPasswordVisible) {
                editText.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                toggleButton.setImageResource(R.drawable.ic_eye_password);
            } else {
                editText.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
                toggleButton.setImageResource(R.drawable.ic_eye_password);
            }
            editText.setSelection(editText.getText().length());
        } else if (editText.getId() == R.id.confirm_password_edittext) {
            confirmPasswordVisible = !confirmPasswordVisible;
            if (confirmPasswordVisible) {
                editText.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                toggleButton.setImageResource(R.drawable.ic_eye_password);
            } else {
                editText.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
                toggleButton.setImageResource(R.drawable.ic_eye_password);
            }
            editText.setSelection(editText.getText().length());
        }
    }

    @Override
    public void onBackPressed() {
        startActivity(new Intent(ResetPasswordActivity.this, LoginActivity.class));
        finish();
    }
}
