package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.MenuItem;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.ProfileData;
import com.example.blueprint.api.ProfileResponse;
import com.example.blueprint.api.RetrofitClient;
import com.bumptech.glide.Glide;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileActivity extends AppCompatActivity {

    private static final String BASE_URL = "http://10.106.203.6/blueprint/";

    private ImageView avatarImageView;
    private TextView usernameTextView;
    private TextView userEmailTextView;
    private TextView blueprintCountTextView;
    private TextView scanCountTextView;
    private TextView daysActiveCountTextView;
    private SharedPreferences prefs;
    private BottomNavigationView bottomNavigationView;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        // Initialize RetrofitClient if not already done
        RetrofitClient.init(this);

        prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        avatarImageView = findViewById(R.id.avatar);
        usernameTextView = findViewById(R.id.user_name);
        userEmailTextView = findViewById(R.id.user_email);
        blueprintCountTextView = findViewById(R.id.blueprint_count);
        scanCountTextView = findViewById(R.id.scan_count);
        daysActiveCountTextView = findViewById(R.id.days_active_count);
        apiService = RetrofitClient.getApiService();

        // Set default values
        if (blueprintCountTextView != null) blueprintCountTextView.setText("0");
        if (scanCountTextView != null) scanCountTextView.setText("0");
        if (daysActiveCountTextView != null) daysActiveCountTextView.setText("0");

        // Load counts from SharedPreferences
        loadCountsFromPrefs();

        // Add long-click listener to avatar for manual refresh (for debugging)
        if (avatarImageView != null) {
            avatarImageView.setOnLongClickListener(v -> {
                Log.d("ProfileActivity", "Manual refresh triggered");
                Toast.makeText(ProfileActivity.this, "Refreshing profile...", Toast.LENGTH_SHORT).show();
                loadProfileData();
                return true;
            });
        }

        // --- Correct, Simple Click Listener ---
        View editProfileRow = findViewById(R.id.edit_profile_row);
        if (editProfileRow != null) {
            editProfileRow.setOnClickListener(v -> {
                // This intent starts the EditProfileActivity
                startActivity(new Intent(ProfileActivity.this, EditProfileActivity.class));
            });
        }

        // --- Subscription Card Click Listener ---
        View subscriptionCard = findViewById(R.id.subscription_card);
        if (subscriptionCard != null) {
            subscriptionCard.setOnClickListener(v -> {
                // Navigate to SubscriptionActivity
                startActivity(new Intent(ProfileActivity.this, SubscriptionActivity.class));
            });
        }

        // --- Subscription TextView Click Listener (additional) ---
        TextView subscriptionTextView = findViewById(R.id.subscription_option);
        if (subscriptionTextView != null) {
            subscriptionTextView.setOnClickListener(v -> {
                // Navigate to SubscriptionActivity
                startActivity(new Intent(ProfileActivity.this, SubscriptionActivity.class));
            });
        }

        // --- Bottom Navigation ---
        bottomNavigationView = findViewById(R.id.bottom_navigation);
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
            } else if (itemId == R.id.nav_splan) {
                startActivity(new Intent(getApplicationContext(), SplanActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_saved) {
                startActivity(new Intent(getApplicationContext(), SavedActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_profile) {
                return true; // Already on this screen
            }
            return false;
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Load local counts first for immediate display
        loadCountsFromPrefs();
        // Then load from API (which may override with server data)
        loadProfileData();
        // Set the profile icon as selected in the bottom navigation
        if (bottomNavigationView != null) {
            bottomNavigationView.setSelectedItemId(R.id.nav_profile);
        }
    }

    private void loadProfileData() {
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(ProfileActivity.this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }
        Log.d("ProfileActivity", "Loading profile data for user ID: " + userId);
        Call<ProfileResponse> call = apiService.getProfile(String.valueOf(userId));
        call.enqueue(new Callback<ProfileResponse>() {
            @Override
            public void onResponse(Call<ProfileResponse> call, Response<ProfileResponse> response) {
                Log.d("ProfileActivity", "Profile API response received, success: " + response.isSuccessful());
                if (response.isSuccessful() && response.body() != null) {
                    ProfileResponse profileResponse = response.body();
                    Log.d("ProfileActivity", "Profile response status: " + profileResponse.getStatus());
                    if ("success".equals(profileResponse.getStatus()) && profileResponse.getData() != null) {
                        ProfileData profileData = profileResponse.getData();
                        Log.d("ProfileActivity", "Updating UI with username: " + profileData.getUsername() + ", email: " + profileData.getEmail());
                        Log.d("ProfileActivity", "Avatar path from API: '" + profileData.getAvatar_path() + "'");

                        // Update UI with API data
                        if (usernameTextView != null) {
                            usernameTextView.setText(profileData.getUsername() != null ? profileData.getUsername() : "Username");
                        }
                        if (userEmailTextView != null) {
                            userEmailTextView.setText(profileData.getEmail() != null ? profileData.getEmail() : "Email");
                        }
                        if (blueprintCountTextView != null) {
                            int localBlueprintCount = prefs.getInt("local_blueprint_count", 0);
                            int apiBlueprintCount = profileData.getBlueprint_count();
                            // Use the higher value (local if API is behind)
                            int displayCount = Math.max(localBlueprintCount, apiBlueprintCount);
                            blueprintCountTextView.setText(String.valueOf(displayCount));
                        }
                        if (scanCountTextView != null) {
                            int localScanCount = prefs.getInt("local_scan_count", 0);
                            int apiScanCount = profileData.getScan_count();
                            // Use the higher value (local if API is behind)
                            int displayCount = Math.max(localScanCount, apiScanCount);
                            scanCountTextView.setText(String.valueOf(displayCount));
                        }
                        if (daysActiveCountTextView != null) {
                            int localDaysActive = prefs.getInt("local_days_active", 0);
                            int apiDaysActive = profileData.getDays_active();
                            // Use the higher value (local if API is behind)
                            int displayCount = Math.max(localDaysActive, apiDaysActive);
                            daysActiveCountTextView.setText(String.valueOf(displayCount));
                        }

                        // Save to SharedPreferences for local access
                        SharedPreferences.Editor editor = prefs.edit();
                        editor.putString("username", profileData.getUsername());
                        editor.putString("email", profileData.getEmail());
                        editor.putString("phone", profileData.getPhone());
                        editor.putString("institution", profileData.getInstitution());
                        editor.putString("class_department", profileData.getClass_department());
                        editor.putString("academic_year", profileData.getAcademic_year());
                        editor.putString("bio", profileData.getBio());
                        if (profileData.getAvatar_path() != null) {
                            editor.putString("avatar_path", profileData.getAvatar_path()); // Save avatar path only if not null
                        }
                        // Save counts from API to sync local counts (use higher values)
                        int currentLocalBlueprint = prefs.getInt("local_blueprint_count", 0);
                        int currentLocalScan = prefs.getInt("local_scan_count", 0);
                        int currentLocalDays = prefs.getInt("local_days_active", 0);

                        editor.putInt("local_blueprint_count", Math.max(currentLocalBlueprint, profileData.getBlueprint_count()));
                        editor.putInt("local_scan_count", Math.max(currentLocalScan, profileData.getScan_count()));
                        editor.putInt("local_days_active", Math.max(currentLocalDays, profileData.getDays_active()));
                        editor.apply();
                        Log.d("ProfileActivity", "Profile data saved to SharedPreferences");

                        // Handle profile picture
                        if (avatarImageView != null) {
                            String avatarPath = profileData.getAvatar_path();
                            Log.d("ProfileActivity", "API avatar path: '" + avatarPath + "'");
                            if (avatarPath == null || avatarPath.isEmpty()) {
                                // Use local avatar path if API doesn't have it
                                avatarPath = prefs.getString("avatar_path", null);
                                Log.d("ProfileActivity", "Using local avatar path: '" + avatarPath + "'");
                            }

                            if (avatarPath != null && !avatarPath.isEmpty()) {
                                // Normalize the image URL
                                String imageUrl;
                                if (avatarPath.startsWith("http://") || avatarPath.startsWith("https://")) {
                                    imageUrl = avatarPath;
                                } else {
                                    String normalizedPath = avatarPath.startsWith("/") ? avatarPath.substring(1) : avatarPath;
                                    imageUrl = BASE_URL + normalizedPath;
                                }

                                Log.d("ProfileActivity", "Loading avatar image URL: " + imageUrl);

                                // Cache-busting with Glide to avoid stale image
                                Glide.with(ProfileActivity.this)
                                    .load(imageUrl + "?t=" + System.currentTimeMillis())
                                    .placeholder(R.drawable.ic_profile)
                                    .error(R.drawable.ic_profile)
                                    .circleCrop()
                                    .into(avatarImageView);
                            } else {
                                // Fallback to local stored URI or default icon
                                String localImageUri = prefs.getString("profile_picture_uri", null);
                                if (localImageUri != null) {
                                    try {
                                        Uri imageUri = Uri.parse(localImageUri);
                                        Glide.with(ProfileActivity.this)
                                            .load(imageUri)
                                            .circleCrop()
                                            .error(R.drawable.ic_profile)
                                            .into(avatarImageView);
                                    } catch (Exception e) {
                                        avatarImageView.setImageResource(R.drawable.ic_profile);
                                    }
                                } else {
                                    avatarImageView.setImageResource(R.drawable.ic_profile);
                                }
                            }
                        }
                    } else {
                        Log.w("ProfileActivity", "Profile API returned error or no data");
                        // Fallback to local data if API fails
                        loadLocalProfileData();
                    }
                } else {
                    Log.w("ProfileActivity", "Profile API call failed with code: " + response.code());
                    // Fallback to local data if API fails
                    loadLocalProfileData();
                }
            }

            @Override
            public void onFailure(Call<ProfileResponse> call, Throwable t) {
                Log.e("ProfileActivity", "Profile API call failed with error: " + t.getMessage());
                Toast.makeText(ProfileActivity.this, "Failed to load profile: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                // Fallback to local data
                loadLocalProfileData();
            }
        });
    }

    private void loadLocalProfileData() {
        // Load username
        if (usernameTextView != null) {
            String username = prefs.getString("username", "Username");
            usernameTextView.setText(username);
        }
        // Load email
        if (userEmailTextView != null) {
            String email = prefs.getString("email", "Email");
            userEmailTextView.setText(email);
        }

        // Load profile picture
        if (avatarImageView != null) {
            String localAvatarPath = prefs.getString("avatar_path", null);
            String imageUriString = prefs.getString("profile_picture_uri", null);
            if (localAvatarPath != null && !localAvatarPath.isEmpty()) {
                // Normalize and load path from avatar_path (server image path)
                String imageUrl;
                if (localAvatarPath.startsWith("http://") || localAvatarPath.startsWith("https://")) {
                    imageUrl = localAvatarPath;
                } else {
                    String normalizedPath = localAvatarPath.startsWith("/") ? localAvatarPath.substring(1) : localAvatarPath;
                    imageUrl = BASE_URL + normalizedPath;
                }
                Glide.with(ProfileActivity.this)
                    .load(imageUrl)
                    .placeholder(R.drawable.ic_profile)
                    .error(R.drawable.ic_profile)
                    .circleCrop()
                    .into(avatarImageView);
            } else if (imageUriString != null) {
                try {
                    Uri imageUri = Uri.parse(imageUriString);
                    Glide.with(this)
                        .load(imageUri)
                        .placeholder(R.drawable.ic_profile)
                        .error(R.drawable.ic_profile)
                        .circleCrop()
                        .into(avatarImageView);
                } catch (Exception e) {
                    Toast.makeText(this, "Failed to load profile image", Toast.LENGTH_SHORT).show();
                    avatarImageView.setImageResource(R.drawable.ic_profile);
                }
            } else {
                avatarImageView.setImageResource(R.drawable.ic_profile);
            }
        }
    }

    private void loadCountsFromPrefs() {
        int blueprintCount = prefs.getInt("local_blueprint_count", 0);
        int scanCount = prefs.getInt("local_scan_count", 0);
        int daysActive = prefs.getInt("local_days_active", 0);

        Log.d("ProfileActivity", "Loading counts from prefs - Blueprint: " + blueprintCount + ", Scan: " + scanCount + ", Days: " + daysActive);

        if (blueprintCountTextView != null) blueprintCountTextView.setText(String.valueOf(blueprintCount));
        if (scanCountTextView != null) scanCountTextView.setText(String.valueOf(scanCount));
        if (daysActiveCountTextView != null) daysActiveCountTextView.setText(String.valueOf(daysActive));
    }

    private void loadImageFromUrl(String imageUrl) {
        new Thread(() -> {
            try {
                URL url = new URL(imageUrl);
                HttpURLConnection connection = (HttpURLConnection) url.openConnection();
                connection.setDoInput(true);
                connection.connect();
                InputStream input = connection.getInputStream();
                Bitmap bitmap = BitmapFactory.decodeStream(input);
                runOnUiThread(() -> {
                    if (avatarImageView != null) {
                        avatarImageView.setImageBitmap(bitmap);
                    }
                });
            } catch (IOException e) {
                runOnUiThread(() -> {
                    // If server image fails, load local image
                    String localImageUri = prefs.getString("profile_picture_uri", null);
                    if (localImageUri != null) {
                        try {
                            Uri imageUri = Uri.parse(localImageUri);
                            avatarImageView.setImageURI(imageUri);
                        } catch (Exception ex) {
                            avatarImageView.setImageResource(R.drawable.ic_profile);
                        }
                    } else {
                        avatarImageView.setImageResource(R.drawable.ic_profile);
                    }
                    Toast.makeText(ProfileActivity.this, "Failed to load profile image from server", Toast.LENGTH_SHORT).show();
                });
            }
        }).start();
    }
}
