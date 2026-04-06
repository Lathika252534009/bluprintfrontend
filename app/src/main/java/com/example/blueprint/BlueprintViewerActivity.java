package com.example.blueprint;

import android.os.Bundle;
import android.view.View;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;

public class BlueprintViewerActivity extends AppCompatActivity implements View.OnClickListener {

    private TextView frequencyTab, importantTab, predictedTab;
    private View frequencyContent, importantContent, predictedContent;
    private TextView tvFrequency, tvImportant, tvPredicted;

    private String frequencyText = "";
    private String importantText = "";
    private String predictedText = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_blueprint_viewer);

        // Get data from intent
        String title = getIntent().getStringExtra("blueprint_title");
        frequencyText = getIntent().getStringExtra("frequency_content");
        importantText = getIntent().getStringExtra("important_content");
        predictedText = getIntent().getStringExtra("predicted_content");

        // Initialize views
        frequencyTab = findViewById(R.id.frequency_tab);
        importantTab = findViewById(R.id.important_tab);
        predictedTab = findViewById(R.id.predicted_tab);

        frequencyContent = findViewById(R.id.frequency_content);
        importantContent = findViewById(R.id.important_content);
        predictedContent = findViewById(R.id.predicted_content);

        tvFrequency = findViewById(R.id.tvFrequencyContent);
        tvImportant = findViewById(R.id.tvImportantContent);
        tvPredicted = findViewById(R.id.tvPredictedContent);

        // Set content
        tvFrequency.setText(frequencyText != null ? frequencyText : "No frequency data available");
        tvImportant.setText(importantText != null ? importantText : "No important topics available");
        tvPredicted.setText(predictedText != null ? predictedText : "No predicted questions available");

        // Set click listeners
        frequencyTab.setOnClickListener(this);
        importantTab.setOnClickListener(this);
        predictedTab.setOnClickListener(this);

        // Set toolbar title
        MaterialToolbar toolbar = findViewById(R.id.toolbar);
        if (title != null) {
            toolbar.setTitle(title);
        }
        toolbar.setNavigationOnClickListener(v -> finish());

        // Set initial state
        selectTab(frequencyTab);
    }

    @Override
    public void onClick(View v) {
        if (v.getId() == R.id.frequency_tab) {
            selectTab(frequencyTab);
        } else if (v.getId() == R.id.important_tab) {
            selectTab(importantTab);
        } else if (v.getId() == R.id.predicted_tab) {
            selectTab(predictedTab);
        }
    }

    private void selectTab(TextView selectedTab) {
        // Reset all tabs
        frequencyTab.setBackgroundResource(R.drawable.tab_unselected_background);
        importantTab.setBackgroundResource(R.drawable.tab_unselected_background);
        predictedTab.setBackgroundResource(R.drawable.tab_unselected_background);
        frequencyTab.setTextColor(getResources().getColor(android.R.color.black));
        importantTab.setTextColor(getResources().getColor(android.R.color.black));
        predictedTab.setTextColor(getResources().getColor(android.R.color.black));

        frequencyContent.setVisibility(View.GONE);
        importantContent.setVisibility(View.GONE);
        predictedContent.setVisibility(View.GONE);

        // Set selected tab
        selectedTab.setBackgroundResource(R.drawable.tab_selected_background);
        selectedTab.setTextColor(getResources().getColor(android.R.color.white));

        if (selectedTab.getId() == R.id.frequency_tab) {
            frequencyContent.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.important_tab) {
            importantContent.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.predicted_tab) {
            predictedContent.setVisibility(View.VISIBLE);
        }
    }
}