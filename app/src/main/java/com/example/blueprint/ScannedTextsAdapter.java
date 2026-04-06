package com.example.blueprint;

import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.EditScanRequest;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.ScannedText;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ScannedTextsAdapter extends RecyclerView.Adapter<ScannedTextsAdapter.ViewHolder> {

    private List<ScannedText> scannedTexts;
    private ApiService apiService;

    public ScannedTextsAdapter(List<ScannedText> scannedTexts) {
        this.scannedTexts = scannedTexts;
        this.apiService = RetrofitClient.getApiService();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_scanned_text, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        ScannedText scannedText = scannedTexts.get(position);
        holder.contentTextView.setText(scannedText.getContent());
        holder.dateTextView.setText(scannedText.getCreated_at());

        // *** CORRECTED: Pass the itemView to the showEditDialog method ***
        holder.itemView.setOnClickListener(v -> showEditDialog(holder.itemView, scannedText, position));
    }

    @Override
    public int getItemCount() {
        return scannedTexts.size();
    }

    // *** CORRECTED: Method now accepts a View to get the context from ***
    private void showEditDialog(View itemView, ScannedText scannedText, int position) {
        Context context = itemView.getContext();
        AlertDialog.Builder builder = new AlertDialog.Builder(context);
        builder.setTitle("Edit Scanned Text");

        final EditText input = new EditText(context);
        input.setText(scannedText.getContent());
        input.setMinLines(5);
        input.setMaxLines(10);
        builder.setView(input);

        builder.setPositiveButton("Save", (dialog, which) -> {
            String newContent = input.getText().toString().trim();
            if (!newContent.isEmpty()) {
                editScannedText(itemView, scannedText.getId(), newContent, position);
            } else {
                Toast.makeText(context, "Content cannot be empty", Toast.LENGTH_SHORT).show();
            }
        });

        builder.setNegativeButton("Cancel", (dialog, which) -> dialog.cancel());

        builder.show();
    }

    // *** CORRECTED: Method now accepts a View to get the context from ***
    private void editScannedText(View itemView, int id, String content, int position) {
        Context context = itemView.getContext();
        SharedPreferences prefs = context.getSharedPreferences("user_session", Context.MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);

        if (userId == -1) {
            Toast.makeText(context, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        EditScanRequest request = new EditScanRequest(id, userId, content);

        Call<ApiResponse> call = apiService.editScannedText(request);
        call.enqueue(new Callback<ApiResponse>() {
            @Override
            public void onResponse(Call<ApiResponse> call, Response<ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ApiResponse apiResponse = response.body();
                    if ("success".equals(apiResponse.getStatus())) {
                        // Update the local list
                        scannedTexts.get(position).setContent(content);
                        notifyItemChanged(position);
                        Toast.makeText(context, "Scanned text updated", Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(context, "Failed to update: " + apiResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(context, "Failed to update scanned text", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ApiResponse> call, Throwable t) {
                Toast.makeText(context, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView contentTextView;
        TextView dateTextView;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            contentTextView = itemView.findViewById(R.id.text_content);
            dateTextView = itemView.findViewById(R.id.text_date);
        }
    }
}
