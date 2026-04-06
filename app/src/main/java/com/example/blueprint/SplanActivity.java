package com.example.blueprint;

import android.content.Intent;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.bottomnavigation.BottomNavigationView;

public class SplanActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splan);

        MaterialToolbar toolbar = findViewById(R.id.toolbar);
        toolbar.setNavigationOnClickListener(v -> finish());

        // *** CORRECTED: Set up individual listeners for each day ***
        findViewById(R.id.monday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, MondayScheduleActivity.class)));

        findViewById(R.id.tuesday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, TuesdayScheduleActivity.class)));

        findViewById(R.id.wednesday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, WednesdayScheduleActivity.class)));

        findViewById(R.id.thursday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, ThursdayScheduleActivity.class)));

        findViewById(R.id.friday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, FridayScheduleActivity.class)));

        findViewById(R.id.saturday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, SaturdayScheduleActivity.class)));

        findViewById(R.id.sunday_layout).setOnClickListener(v -> 
            startActivity(new Intent(this, SundayScheduleActivity.class)));

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_splan);
        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.nav_blueprint) {
                startActivity(new Intent(getApplicationContext(), BlueprintActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_forum) {
                startActivity(new Intent(getApplicationContext(), ForumActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_saved) {
                startActivity(new Intent(getApplicationContext(), SavedActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_splan) {
                return true;
            } else if (itemId == R.id.nav_profile) {
                startActivity(new Intent(getApplicationContext(), ProfileActivity.class));
                overridePendingTransition(0, 0);
                return true;
            }
            return false;
        });
    }
}
