package com.example.blueprint;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.Blueprint;
import com.example.blueprint.api.RetrofitClient;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BlueprintsAdapter extends RecyclerView.Adapter<BlueprintsAdapter.ViewHolder> {
    private List<Blueprint> blueprints;
    private ApiService apiService = RetrofitClient.getApiService();

    public void setBlueprints(List<Blueprint> blueprints) {
        this.blueprints = blueprints;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_blueprint, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Blueprint blueprint = blueprints.get(position);
        holder.tvTitle.setText(blueprint.getTitle());
        holder.tvDescription.setText(blueprint.getDescription());

        // *** CORRECTED: Pass the item view to the delete method ***
        holder.btnDelete.setOnClickListener(v -> deleteBlueprint(blueprint.getId(), position, holder.itemView));
    }

    @Override
    public int getItemCount() {
        return blueprints != null ? blueprints.size() : 0;
    }

    // *** CORRECTED: Method now accepts a View to get the context from ***
    private void deleteBlueprint(int id, int position, View itemView) {
        apiService.deleteBlueprint(id).enqueue(new Callback<com.example.blueprint.api.ApiResponse>() {
            @Override
            public void onResponse(Call<com.example.blueprint.api.ApiResponse> call, Response<com.example.blueprint.api.ApiResponse> response) {
                if (response.isSuccessful() && "success".equals(response.body().getStatus())) {
                    blueprints.remove(position);
                    notifyItemRemoved(position);
                    // *** CORRECTED: Use the itemView's context ***
                    Toast.makeText(itemView.getContext(), "Deleted", Toast.LENGTH_SHORT).show();
                } else {
                    Toast.makeText(itemView.getContext(), "Failed to delete", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<com.example.blueprint.api.ApiResponse> call, Throwable t) {
                Toast.makeText(itemView.getContext(), "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvTitle, tvDescription;
        Button btnDelete;

        ViewHolder(View itemView) {
            super(itemView);
            tvTitle = itemView.findViewById(R.id.tvTitle);
            tvDescription = itemView.findViewById(R.id.tvDescription);
            btnDelete = itemView.findViewById(R.id.btnDelete);
        }
    }
}