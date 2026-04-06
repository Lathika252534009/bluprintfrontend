package com.example.blueprint;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.ScanListResponse;
import com.example.blueprint.api.ScannedText;

import java.util.ArrayList;
import java.util.List;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ScannedTextsFragment extends Fragment {

    private RecyclerView recyclerView;
    private ScannedTextsAdapter adapter;
    private List<ScannedText> scannedTexts = new ArrayList<>();
    private ApiService apiService;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_scanned_texts, container, false);

        recyclerView = view.findViewById(R.id.recycler_view_scanned_texts);
        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));

        apiService = RetrofitClient.getApiService();

        loadScannedTexts();

        return view;
    }

    private void loadScannedTexts() {
        SharedPreferences prefs = requireActivity().getSharedPreferences("user_session", requireActivity().MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);

        if (userId == -1) {
            Toast.makeText(getContext(), "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        Call<ScanListResponse> call = apiService.getScannedTexts(userId);
        call.enqueue(new Callback<ScanListResponse>() {
            @Override
            public void onResponse(Call<ScanListResponse> call, Response<ScanListResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ScanListResponse scanResponse = response.body();
                    if ("success".equals(scanResponse.getStatus())) {
                        List<ScannedText> allScannedTexts = scanResponse.getData();
                        // Show only the most recent scanned text
                        if (allScannedTexts != null && !allScannedTexts.isEmpty()) {
                            List<ScannedText> recentText = new ArrayList<>();
                            recentText.add(allScannedTexts.get(0)); // Most recent (first in DESC order)
                            adapter = new ScannedTextsAdapter(recentText);
                            recyclerView.setAdapter(adapter);
                        } else {
                            Toast.makeText(getContext(), "No scanned texts found", Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        Toast.makeText(getContext(), "Failed to load scanned texts", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(getContext(), "Failed to load scanned texts", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ScanListResponse> call, Throwable t) {
                Toast.makeText(getContext(), "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}