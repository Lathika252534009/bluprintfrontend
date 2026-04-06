package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button; // Keep for other buttons if any, but clearFileButton is now a TextView
import android.widget.TextView;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.appbar.MaterialToolbar;

public class ScanActivity extends AppCompatActivity {

    private CardView scanCard;
    private CardView uploadCard;
    private TextView clearStateView; // CORRECTED: Changed from Button to TextView
    private SharedPreferences prefs;

    private static final String PREFS_NAME = "SyllabusState";
    private static final String KEY_SYLLABUS_LOADED = "isSyllabusLoaded";

    private final ActivityResultLauncher<Intent> activityLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == RESULT_OK) {
                    setSyllabusLoadedState(true);
                }
                updateUIState();
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_scan);

        scanCard = findViewById(R.id.scan_card);
        uploadCard = findViewById(R.id.upload_card);
        // *** CORRECTED: Find the TextView by its correct ID ***
        clearStateView = findViewById(R.id.clear_state_view);
        MaterialToolbar toolbar = findViewById(R.id.toolbar);

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        toolbar.setNavigationOnClickListener(v -> finish());

        scanCard.setOnClickListener(v -> {
            Intent intent = new Intent(ScanActivity.this, CameraActivity.class);
            activityLauncher.launch(intent);
        });

        uploadCard.setOnClickListener(v -> {
            Intent intent = new Intent(ScanActivity.this, UploadActivity.class);
            activityLauncher.launch(intent);
        });

        // *** CORRECTED: Set listener on the TextView ***
        clearStateView.setOnClickListener(v -> {
            setSyllabusLoadedState(false);
            updateUIState();
        });

        updateUIState();
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateUIState();
    }

    private void updateUIState() {
        boolean isLoaded = isSyllabusLoaded();

        if (isLoaded) {
            scanCard.setEnabled(false);
            uploadCard.setEnabled(false);
            scanCard.setAlpha(0.5f);
            uploadCard.setAlpha(0.5f);
            // *** CORRECTED: Show the TextView ***
            clearStateView.setVisibility(View.VISIBLE);
        } else {
            scanCard.setEnabled(true);
            uploadCard.setEnabled(true);
            scanCard.setAlpha(1.0f);
            uploadCard.setAlpha(1.0f);
            // *** CORRECTED: Hide the TextView ***
            clearStateView.setVisibility(View.GONE);
        }
    }

    private boolean isSyllabusLoaded() {
        return prefs.getBoolean(KEY_SYLLABUS_LOADED, false);
    }

    private void setSyllabusLoadedState(boolean isLoaded) {
        prefs.edit().putBoolean(KEY_SYLLABUS_LOADED, isLoaded).apply();
    }
}
