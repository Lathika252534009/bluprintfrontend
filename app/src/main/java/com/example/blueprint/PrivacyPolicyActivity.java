package com.example.blueprint;

import android.os.Bundle;
import android.util.Log;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class PrivacyPolicyActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            setContentView(R.layout.activity_privacy_policy);

            findViewById(R.id.back_button).setOnClickListener(v -> finish());
            findViewById(R.id.i_understand_button).setOnClickListener(v -> finish());
        } catch (Exception e) {
            Log.e("PrivacyPolicyActivity", "onCreate failed", e);
            Toast.makeText(this, "Startup error: " + e.getClass().getSimpleName() + ": " + e.getMessage(), Toast.LENGTH_LONG).show();
            return;
        }
    }
}