package com.example.blueprint;

import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class TuesdayScheduleActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.tuesday_schedule);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
    }
}
