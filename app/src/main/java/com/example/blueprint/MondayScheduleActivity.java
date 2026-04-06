package com.example.blueprint;

import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class MondayScheduleActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.monday_schedule);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
    }
}