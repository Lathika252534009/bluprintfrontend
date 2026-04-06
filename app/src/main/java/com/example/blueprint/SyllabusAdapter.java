package com.example.blueprint;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.SyllabusItem;

import java.util.List;

public class SyllabusAdapter extends RecyclerView.Adapter<SyllabusAdapter.ViewHolder> {

    private List<SyllabusItem> syllabusItems;

    public SyllabusAdapter(List<SyllabusItem> syllabusItems) {
        this.syllabusItems = syllabusItems;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_syllabus, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        SyllabusItem syllabusItem = syllabusItems.get(position);
        holder.fileNameTextView.setText(syllabusItem.getFileName());
        holder.syllabusTextView.setText(syllabusItem.getSyllabusText());
        holder.dateTextView.setText(syllabusItem.getUploadedAt());
    }

    @Override
    public int getItemCount() {
        return syllabusItems.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView fileNameTextView;
        TextView syllabusTextView;
        TextView dateTextView;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            fileNameTextView = itemView.findViewById(R.id.text_file_name);
            syllabusTextView = itemView.findViewById(R.id.text_syllabus_content);
            dateTextView = itemView.findViewById(R.id.text_date);
        }
    }
}