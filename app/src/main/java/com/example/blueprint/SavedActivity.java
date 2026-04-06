
package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.SavedItem;
import com.example.blueprint.api.SavedItemsResponse;
import com.google.android.material.bottomnavigation.BottomNavigationView;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SavedActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private LinearLayout emptyState;
    private ApiService apiService;
    private List<SavedItem> savedItems = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_saved);

        recyclerView = findViewById(R.id.saved_files_recyclerview);
        emptyState = findViewById(R.id.empty_state_placeholder);

        apiService = RetrofitClient.getApiService();

        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        loadSavedItems();

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_saved);

        bottomNavigationView.setOnNavigationItemSelectedListener(new BottomNavigationView.OnNavigationItemSelectedListener() {
            @Override
            public boolean onNavigationItemSelected(@NonNull MenuItem item) {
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
                    return true;
                } else if (itemId == R.id.nav_splan) {
                    try {
                        startActivity(new Intent(getApplicationContext(), SplanActivity.class));
                        overridePendingTransition(0, 0);
                    } catch (Exception e) {
                        android.util.Log.e("SavedActivity", "Failed to open SplanActivity", e);
                        android.widget.Toast.makeText(SavedActivity.this, "Cannot open S-Plan: " + e.getClass().getSimpleName(), android.widget.Toast.LENGTH_LONG).show();
                    }
                    return true;
                } else if (itemId == R.id.nav_profile) {
                    startActivity(new Intent(getApplicationContext(), ProfileActivity.class));
                    overridePendingTransition(0, 0);
                    return true;
                }
                return false;
            }
        });
    }

    private void loadSavedItems() {
        SharedPreferences sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }
        Call<SavedItemsResponse> call = apiService.getSavedItems(String.valueOf(userId));
        call.enqueue(new Callback<SavedItemsResponse>() {
            @Override
            public void onResponse(Call<SavedItemsResponse> call, Response<SavedItemsResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    SavedItemsResponse savedResponse = response.body();
                    if ("success".equals(savedResponse.getStatus())) {
                        savedItems = savedResponse.getData();
                        updateUI();
                    } else {
                        Toast.makeText(SavedActivity.this, savedResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(SavedActivity.this, "Failed to load saved items", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<SavedItemsResponse> call, Throwable t) {
                Toast.makeText(SavedActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateUI() {
        if (savedItems.isEmpty()) {
            emptyState.setVisibility(View.VISIBLE);
            recyclerView.setVisibility(View.GONE);
        } else {
            emptyState.setVisibility(View.GONE);
            recyclerView.setVisibility(View.VISIBLE);
            recyclerView.setAdapter(new SavedFileAdapter(savedItems, this));
        }
    }
}