package com.example.blueprint;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.PastPaper;

import java.util.List;

public class PastPapersAdapter extends RecyclerView.Adapter<PastPapersAdapter.ViewHolder> {

    private List<PastPaper> pastPapers;

    public PastPapersAdapter(List<PastPaper> pastPapers) {
        this.pastPapers = pastPapers;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_past_paper, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        PastPaper pastPaper = pastPapers.get(position);
        holder.fileNameTextView.setText(pastPaper.getFile_name());
        holder.analysisTextView.setText(pastPaper.getAnalysis());
        holder.dateTextView.setText(pastPaper.getUploaded_at());
    }

    @Override
    public int getItemCount() {
        return pastPapers.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView fileNameTextView;
        TextView analysisTextView;
        TextView dateTextView;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            fileNameTextView = itemView.findViewById(R.id.text_file_name);
            analysisTextView = itemView.findViewById(R.id.text_analysis);
            dateTextView = itemView.findViewById(R.id.text_date);
        }
    }
}