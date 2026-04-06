package com.example.blueprint;

import android.os.Bundle;
import android.widget.RadioButton;
import androidx.appcompat.app.AppCompatActivity;
import java.util.ArrayList;
import java.util.List;

public class ThursdayScheduleActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.thursday_schedule);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        // Find all RadioButtons in the layout and set click listeners to toggle checked state
        List<RadioButton> radioButtons = findAllRadioButtons(findViewById(android.R.id.content));
        for (RadioButton radioButton : radioButtons) {
            radioButton.setOnClickListener(v -> {
                RadioButton rb = (RadioButton) v;
                if (rb.isChecked()) {
                    rb.setChecked(false);
                } else {
                    rb.setChecked(true);
                }
            });
        }
    }

    private List<RadioButton> findAllRadioButtons(android.view.View view) {
        List<RadioButton> radioButtons = new ArrayList<>();
        if (view instanceof RadioButton) {
            radioButtons.add((RadioButton) view);
        } else if (view instanceof android.view.ViewGroup) {
            android.view.ViewGroup viewGroup = (android.view.ViewGroup) view;
            for (int i = 0; i < viewGroup.getChildCount(); i++) {
                radioButtons.addAll(findAllRadioButtons(viewGroup.getChildAt(i)));
            }
        }
        return radioButtons;
    }
}
