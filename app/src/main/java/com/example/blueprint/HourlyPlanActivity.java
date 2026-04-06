package com.example.blueprint;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.RadioButton;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import java.util.HashSet;
import java.util.Set;

public class HourlyPlanActivity extends AppCompatActivity {

    private SharedPreferences prefs;
    private Set<String> completedTasks;
    private static final String PREFS_NAME = "HourlyPlanState";
    // Using a unique key for this specific schedule to avoid conflicts with other static schedules
    private static final String COMPLETED_TASKS_KEY = "completed_tasks_hourly";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hourly_plan);

        // Initialize SharedPreferences to store the state of completed tasks
        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        completedTasks = new HashSet<>(prefs.getStringSet(COMPLETED_TASKS_KEY, new HashSet<>()));

        // Handle the back button click
        ImageButton backButton = findViewById(R.id.back_button);
        backButton.setOnClickListener(v -> finish());

        // Find the main container that holds all the CardViews
        ViewGroup mainContainer = (ViewGroup) findViewById(android.R.id.content);
        ViewGroup scheduleContainer = findScheduleContainer(mainContainer);

        if (scheduleContainer != null) {
            setupRadioButtons(scheduleContainer);
        }
    }

    // Recursively find the LinearLayout that contains the CardViews
    private ViewGroup findScheduleContainer(ViewGroup parent) {
        for (int i = 0; i < parent.getChildCount(); i++) {
            View child = parent.getChildAt(i);
            if (child.getId() == R.id.weekday_schedule_button) { // A known view in the layout
                if(parent instanceof ViewGroup) return parent;
            } else if (child instanceof ViewGroup) {
                ViewGroup found = findScheduleContainer((ViewGroup) child);
                if (found != null) return found;
            }
        }
        return null;
    }

    private void setupRadioButtons(ViewGroup container) {
        // Iterate through all the CardViews inside the main LinearLayout
        for (int i = 0; i < container.getChildCount(); i++) {
            View child = container.getChildAt(i);
            if (child instanceof CardView) {
                CardView card = (CardView) child;
                // The RadioButton is inside a nested LinearLayout within the CardView
                ViewGroup cardContent = (ViewGroup) card.getChildAt(0);
                RadioButton radioButton = findRadioButton(cardContent);

                if (radioButton != null) {
                    // Create a unique ID for each task based on its position in the layout
                    final String taskId = "task_" + i;

                    // Restore the state: if task is completed, check and disable the button
                    if (completedTasks.contains(taskId)) {
                        radioButton.setChecked(true);
                        radioButton.setEnabled(false);
                    }

                    // Set the click listener
                    radioButton.setOnClickListener(v -> {
                        Toast.makeText(HourlyPlanActivity.this, "Task marked as complete!", Toast.LENGTH_SHORT).show();
                        radioButton.setEnabled(false);
                        completedTasks.add(taskId);
                        saveCompletedTasks();
                    });
                }
            }
        }
    }

    // Helper method to recursively find the first RadioButton in a view group
    private RadioButton findRadioButton(ViewGroup parent) {
        for (int i = 0; i < parent.getChildCount(); i++) {
            View child = parent.getChildAt(i);
            if (child instanceof RadioButton) {
                return (RadioButton) child;
            } else if (child instanceof ViewGroup) {
                RadioButton found = findRadioButton((ViewGroup) child);
                if (found != null) {
                    return found;
                }
            }
        }
        return null;
    }

    private void saveCompletedTasks() {
        prefs.edit().putStringSet(COMPLETED_TASKS_KEY, completedTasks).apply();
    }
}
