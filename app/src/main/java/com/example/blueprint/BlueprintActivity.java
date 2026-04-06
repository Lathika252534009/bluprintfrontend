package com.example.blueprint;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.MenuItem;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class BlueprintActivity extends AppCompatActivity {

    private BottomNavigationView bottomNavigationView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_blueprint);

        ImageView settingsIcon = findViewById(R.id.settings_icon);
        settingsIcon.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BlueprintActivity.this, SettingsActivity.class);
                startActivity(intent);
            }
        });

        TextView syllabusScannerButton = findViewById(R.id.syllabus_scanner_button);
        syllabusScannerButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BlueprintActivity.this, ScanActivity.class);
                startActivity(intent);
            }
        });

        TextView analyzePastPapersButton = findViewById(R.id.analyze_past_papers_button);
        analyzePastPapersButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BlueprintActivity.this, AnalyzePastPapersActivity.class);
                startActivity(intent);
            }
        });

        TextView generateBlueprintButton = findViewById(R.id.generate_blueprint_button);
        generateBlueprintButton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BlueprintActivity.this, GenerateBlueprintActivity.class);
                startActivity(intent);
            }
        });

        bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setOnNavigationItemSelectedListener(new BottomNavigationView.OnNavigationItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
                int itemId = item.getItemId();
                Log.d("BlueprintActivity", "Navigation item selected: " + itemId);
                if (itemId == R.id.nav_blueprint) {
                    return true;
                } else if (itemId == R.id.nav_forum) {
                    try {
                        startActivity(new Intent(getApplicationContext(), ForumActivity.class));
                        overridePendingTransition(0, 0);
                    } catch (Exception e) {
                        Log.e("BlueprintActivity", "Failed to open ForumActivity", e);
                        Toast.makeText(BlueprintActivity.this, "Cannot open Forum", Toast.LENGTH_LONG).show();
                    }
                    return true;
                } else if (itemId == R.id.nav_saved) {
                    try {
                        startActivity(new Intent(getApplicationContext(), SavedActivity.class));
                        overridePendingTransition(0, 0);
                    } catch (Exception e) {
                        Log.e("BlueprintActivity", "Failed to open SavedActivity", e);
                        Toast.makeText(BlueprintActivity.this, "Cannot open Saved", Toast.LENGTH_LONG).show();
                    }
                    return true;
                } else if (itemId == R.id.nav_splan) {
                    try {
                        startActivity(new Intent(getApplicationContext(), SplanActivity.class));
                        overridePendingTransition(0, 0);
                    } catch (Exception e) {
                        Log.e("BlueprintActivity", "Failed to open SplanActivity", e);
                        Toast.makeText(BlueprintActivity.this, "Cannot open S-Plan: " + e.getClass().getSimpleName(), Toast.LENGTH_LONG).show();
                    }
                    return true;
                } else if (itemId == R.id.nav_profile) {
                    Log.d("BlueprintActivity", "Profile nav item clicked");
                    Toast.makeText(BlueprintActivity.this, "Opening Profile", Toast.LENGTH_SHORT).show();
                    try {
                        startActivity(new Intent(getApplicationContext(), ProfileActivity.class));
                        overridePendingTransition(0, 0);
                    } catch (Exception e) {
                        Log.e("BlueprintActivity", "Failed to open ProfileActivity", e);
                        Toast.makeText(BlueprintActivity.this, "Cannot open Profile", Toast.LENGTH_LONG).show();
                    }
                    return true;
                }
                return false;
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        bottomNavigationView.setSelectedItemId(R.id.nav_blueprint);
    }
}