package com.example.blueprint;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.button.MaterialButton;

public class SubscriptionActivity extends AppCompatActivity {

    private MaterialButton btnSubscribe;
    private MaterialButton btnSkipForNow;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.subscription_layout);

        // Set status bar color for better appearance
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(getResources().getColor(android.R.color.black));
        }

        // Initialize views
        btnSubscribe = findViewById(R.id.btnSubscribe);
        btnSkipForNow = findViewById(R.id.btnSkipForNow);

        // Set up click listeners
        setupClickListeners();
    }

    private void setupClickListeners() {
        // Subscribe button click listener
        btnSubscribe.setOnClickListener(v -> {
            // Handle subscription action
            handleSubscription();
        });

        // Skip button click listener
        btnSkipForNow.setOnClickListener(v -> {
            // Handle skip action
            handleSkip();
        });
    }

    private void handleSubscription() {
        // TODO: Implement subscription logic
        // This could include:
        // - Google Play Billing
        // - Payment gateway integration
        // - Shared preferences to mark user as premium
        // - Firebase/Analytics tracking

        // Example: Save subscription state
        saveSubscriptionState(true);

        // Navigate to main activity or show confirmation
        navigateToHome();
    }

    private void handleSkip() {
        // TODO: Implement skip logic
        // This could include:
        // - Marking skip as "seen" so it doesn't show again
        // - Analytics tracking for skipped users

        // Example: Save skip preference
        saveSubscriptionState(false);

        // Navigate to main activity
        navigateToHome();
    }

    private void saveSubscriptionState(boolean isPremium) {
        // TODO: Implement SharedPreferences or database save
        // Example:
        // SharedPreferences prefs = getSharedPreferences("app_prefs", MODE_PRIVATE);
        // prefs.edit().putBoolean("is_premium", isPremium).apply();
    }

    private void navigateToHome() {
        // Navigate to your main activity
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }
}
