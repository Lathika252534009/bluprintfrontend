package com.example.blueprint;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.Blueprint;
import com.example.blueprint.api.BlueprintListResponse;
// CORRECTED: Removed unused and incorrect import
// import com.example.blueprint.api.CreateBlueprintRequest;
import com.example.blueprint.api.RetrofitClient;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BlueprintsActivity extends AppCompatActivity {
    private ApiService apiService;
    private RecyclerView recyclerView;
    private BlueprintsAdapter adapter;
    private EditText etTitle, etDescription;
    private Button btnCreate;
    private SharedPreferences sessionPrefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_blueprints);

        apiService = RetrofitClient.getApiService();
        sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);
        
        recyclerView = findViewById(R.id.recyclerViewBlueprints);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        adapter = new BlueprintsAdapter();
        recyclerView.setAdapter(adapter);

        etTitle = findViewById(R.id.etTitle);
        etDescription = findViewById(R.id.etDescription);
        btnCreate = findViewById(R.id.btnCreate);

        btnCreate.setOnClickListener(v -> createBlueprint());

        loadBlueprints();
    }

    private void loadBlueprints() {
        String userId = String.valueOf(sessionPrefs.getInt("user_id", -1));
        if (userId.equals("-1")) {
            Toast.makeText(BlueprintsActivity.this, "Please log in to view blueprints.", Toast.LENGTH_SHORT).show();
            return;
        }

        apiService.getBlueprints(userId).enqueue(new Callback<BlueprintListResponse>() {
            @Override
            public void onResponse(Call<BlueprintListResponse> call, Response<BlueprintListResponse> response) {
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    List<Blueprint> blueprints = response.body().getData();
                    adapter.setBlueprints(blueprints);
                } else {
                    Toast.makeText(BlueprintsActivity.this, "Failed to load blueprints", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<BlueprintListResponse> call, Throwable t) {
                Toast.makeText(BlueprintsActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void createBlueprint() {
        String title = etTitle.getText().toString().trim();
        String description = etDescription.getText().toString().trim();
        if (title.isEmpty()) {
            Toast.makeText(this, "Title is required", Toast.LENGTH_SHORT).show();
            return;
        }

        String userId = String.valueOf(sessionPrefs.getInt("user_id", -1));

        // *** CORRECTED: Use the Blueprint model directly ***
        Blueprint newBlueprint = new Blueprint();
        newBlueprint.setTitle(title);
        newBlueprint.setDescription(description);
        
        apiService.createBlueprint(userId, newBlueprint).enqueue(new Callback<com.example.blueprint.api.ApiResponse>() {
            @Override
            public void onResponse(Call<com.example.blueprint.api.ApiResponse> call, Response<com.example.blueprint.api.ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    Toast.makeText(BlueprintsActivity.this, "Blueprint created", Toast.LENGTH_SHORT).show();
                    etTitle.setText("");
                    etDescription.setText("");
                    loadBlueprints();  // Refresh list
                } else {
                    Toast.makeText(BlueprintsActivity.this, "Failed to create blueprint", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<com.example.blueprint.api.ApiResponse> call, Throwable t) {
                Toast.makeText(BlueprintsActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}