package com.example.blueprint;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.Scan;

import java.util.List;

public class ScannedTextAdapter extends RecyclerView.Adapter<ScannedTextAdapter.ViewHolder> {

    private final List<Scan> scannedTexts;

    public ScannedTextAdapter(List<Scan> scannedTexts) {
        this.scannedTexts = scannedTexts;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(android.R.layout.simple_list_item_1, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Scan scan = scannedTexts.get(position);
        if (scan != null && scan.getTextContent() != null) {
            holder.textView.setText(scan.getTextContent());
        } else {
            holder.textView.setText("Empty Scan");
        }
    }

    @Override
    public int getItemCount() {
        return scannedTexts != null ? scannedTexts.size() : 0;
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        public final TextView textView;

        public ViewHolder(View view) {
            super(view);
            textView = view.findViewById(android.R.id.text1);
        }
    }
}
