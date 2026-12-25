package com.example.blueprint;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.Blueprint;
import com.example.blueprint.api.BlueprintResponse;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.SavedItem;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SavedFileAdapter extends RecyclerView.Adapter<SavedFileAdapter.ViewHolder> {

    private final List<SavedItem> savedItems;
    private final Context context;
    private final ApiService apiService;

    public SavedFileAdapter(List<SavedItem> savedItems, Context context) {
        this.savedItems = savedItems;
        this.context = context;
        this.apiService = RetrofitClient.getApiService();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.list_item_saved_file, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        SavedItem savedItem = savedItems.get(position);
        // *** CORRECTED: Use the correct method names from the SavedItem model ***
        holder.fileNameTextView.setText(savedItem.getItemTitle());
        holder.fileDateTextView.setText("Saved on: " + savedItem.getCreatedAt());

        // Add click listener to open the blueprint content
        holder.itemView.setOnClickListener(v -> openBlueprintContent(savedItem));
    }

    @Override
    public int getItemCount() {
        return savedItems.size();
    }

    private void openBlueprintContent(SavedItem savedItem) {
        String itemType = savedItem.getItemType();
        android.util.Log.d("SavedFileAdapter", "Item type: '" + itemType + "', Item ID: " + savedItem.getItemId() + ", Title: " + savedItem.getItemTitle());

        if (itemType == null) {
            Toast.makeText(context, "Item type is null", Toast.LENGTH_SHORT).show();
            return;
        }

        String lowerItemType = itemType.toLowerCase();

        if ("blueprint".equals(lowerItemType)) {
            // Fetch blueprint data and open it
            fetchAndDisplayBlueprint(savedItem.getItemId());
        } else if ("pdf".equals(lowerItemType)) {
            // Handle PDF as blueprint content
            openPdfAsBlueprint(savedItem);
        } else if ("paper".equals(lowerItemType)) {
            // Handle past paper
            Toast.makeText(context, "Past paper viewing not implemented yet", Toast.LENGTH_SHORT).show();
        } else {
            Toast.makeText(context, "Unknown item type: " + itemType, Toast.LENGTH_SHORT).show();
        }
    }

    private void fetchAndDisplayBlueprint(int blueprintId) {
        // Create API call to get blueprint details
        Call<BlueprintResponse> call = apiService.getBlueprintDetails(String.valueOf(blueprintId));
        call.enqueue(new Callback<BlueprintResponse>() {
            @Override
            public void onResponse(Call<BlueprintResponse> call, Response<BlueprintResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    BlueprintResponse blueprintResponse = response.body();
                    if ("success".equals(blueprintResponse.getStatus()) && blueprintResponse.getData() != null) {
                        Blueprint blueprint = blueprintResponse.getData();
                        openBlueprintViewer(blueprint);
                    } else {
                        Toast.makeText(context, "Failed to load blueprint", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(context, "Failed to load blueprint", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<BlueprintResponse> call, Throwable t) {
                Toast.makeText(context, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void openPdf(SavedItem savedItem) {
        String fileUrl = savedItem.getFileUrl();
        if (fileUrl != null && !fileUrl.isEmpty()) {
            // Rewrite localhost URLs to the configured backend origin
            String baseOrigin = BuildConfig.API_BASE_URL;
            int blueprintIdx = baseOrigin.indexOf("/blueprint");
            if (blueprintIdx > 0) {
                baseOrigin = baseOrigin.substring(0, blueprintIdx);
            }
            String androidUrl = fileUrl.replace("http://localhost", baseOrigin)
                    .replace("http://127.0.0.1", baseOrigin);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setData(Uri.parse(androidUrl));
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                context.startActivity(intent);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(context, "No PDF viewer found. Please install a PDF viewer app.", Toast.LENGTH_LONG).show();
            }
        } else {
            Toast.makeText(context, "PDF URL not available", Toast.LENGTH_SHORT).show();
        }
    }

    private void openPdfAsBlueprint(SavedItem savedItem) {
        Intent intent = new Intent(context, BlueprintViewerActivity.class);
        intent.putExtra("blueprint_title", savedItem.getItemTitle());
        intent.putExtra("frequency_content", savedItem.getFrequency());
        intent.putExtra("important_content", savedItem.getImportant());
        intent.putExtra("predicted_content", savedItem.getPredicted());
        context.startActivity(intent);
    }

    private void openBlueprintViewer(Blueprint blueprint) {
        Intent intent = new Intent(context, BlueprintViewerActivity.class);
        intent.putExtra("blueprint_title", blueprint.getTitle());
        intent.putExtra("frequency_content", blueprint.getFrequency());
        intent.putExtra("important_content", blueprint.getImportant());
        intent.putExtra("predicted_content", blueprint.getPredicted());
        context.startActivity(intent);
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        public TextView fileNameTextView;
        public TextView fileDateTextView;

        public ViewHolder(View itemView) {
            super(itemView);
            fileNameTextView = itemView.findViewById(R.id.file_name_textview);
            fileDateTextView = itemView.findViewById(R.id.file_date_textview);
        }
    }
}
