package com.example.blueprint;

import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class SundayScheduleActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.sunday_schedule);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
    }
}
