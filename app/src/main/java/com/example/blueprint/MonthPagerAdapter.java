package com.example.blueprint;

import android.content.Context;
import android.graphics.Typeface;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.GridLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.Calendar;

public class MonthPagerAdapter extends RecyclerView.Adapter<MonthPagerAdapter.ViewHolder> {
    private final Context context;
    private final int YEAR = 2026; // show Jan-Dec 2026
    private final String[] monthNames = {"January","February","March","April","May","June","July","August","September","October","November","December"};

    public MonthPagerAdapter(Context ctx) {
        this.context = ctx;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(context).inflate(R.layout.month_page, parent, false);
        return new ViewHolder(v);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        // position 0..11 -> Jan..Dec 2026
        GridLayout grid = holder.grid;
        // remove any existing date views (keep first 7 headers)
        int childCount = grid.getChildCount();
        if (childCount > 7) {
            grid.removeViews(7, childCount - 7);
        }

        // show month title above grid (optional): we'll add it as first row header by adding a TextView spanning all columns
        // Instead leave month title to SplanActivity UI; here we only populate date cells

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.YEAR, YEAR);
        cal.set(Calendar.MONTH, position); // 0-based
        cal.set(Calendar.DAY_OF_MONTH, 1);

        int startDay = cal.get(Calendar.DAY_OF_WEEK); // 1=Sunday
        int daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH);

        // Add blank cells for offset (startDay - 1)
        for (int i = 1; i < startDay; i++) {
            TextView blank = makeDateTextView("");
            grid.addView(blank);
        }

        // Add date cells
        for (int d = 1; d <= daysInMonth; d++) {
            TextView date = makeDateTextView(String.valueOf(d));
            grid.addView(date);
        }

        // Optionally, ensure rows fill: no-op, grid will wrap
    }

    @Override
    public int getItemCount() {
        return 12; // Jan..Dec
    }

    private TextView makeDateTextView(String text) {
        TextView tv = new TextView(context);
        tv.setText(text);
        tv.setTextSize(14);
        tv.setTypeface(Typeface.DEFAULT);
        tv.setGravity(Gravity.CENTER);
        int pad = (int) (6 * context.getResources().getDisplayMetrics().density);
        tv.setPadding(pad, pad, pad, pad);
        // Apply basic background if empty vs date
        // keep simple background; leave styling to drawable/styles in the project
        tv.setBackground(null);
        GridLayout.LayoutParams lp = new GridLayout.LayoutParams();
        lp.width = 0; // make columns distribute equally
        lp.height = ViewGroup.LayoutParams.WRAP_CONTENT;
        lp.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
        tv.setLayoutParams(lp);
        return tv;
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        GridLayout grid;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            grid = itemView.findViewById(R.id.month_grid);
        }
    }
}
