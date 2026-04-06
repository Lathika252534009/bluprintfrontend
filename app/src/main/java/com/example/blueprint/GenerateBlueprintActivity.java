package com.example.blueprint;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

import androidx.core.content.FileProvider;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.util.Log;
import android.view.View;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;

// CORRECTED: Added import for MaterialToolbar
import com.google.android.material.appbar.MaterialToolbar;

import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.GenerateBlueprintRequest;
import com.example.blueprint.api.GenerateBlueprintResponse;
import com.example.blueprint.api.RetrofitClient;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class GenerateBlueprintActivity extends AppCompatActivity implements View.OnClickListener {

    private TextView frequencyTab, importantTab, predictedTab;
    private View frequencyContent, importantContent, predictedContent;
    private TextView tvFrequency, tvImportant, tvPredicted;
    private ImageButton downloadButton;
    private ApiService apiService;

    private String frequencyText = "";
    private String importantText = "";
    private String predictedText = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_generate_blueprint);

        apiService = RetrofitClient.getApiService();

        // Initialize views
        frequencyTab = findViewById(R.id.frequency_tab);
        importantTab = findViewById(R.id.important_tab);
        predictedTab = findViewById(R.id.predicted_tab);

        frequencyContent = findViewById(R.id.frequency_content);
        importantContent = findViewById(R.id.important_content);
        predictedContent = findViewById(R.id.predicted_content);

        tvFrequency = findViewById(R.id.tvFrequencyContent);
        tvImportant = findViewById(R.id.tvImportantContent);
        tvPredicted = findViewById(R.id.tvPredictedContent);

        downloadButton = findViewById(R.id.download_button);

        // Set click listeners
        frequencyTab.setOnClickListener(this);
        importantTab.setOnClickListener(this);
        predictedTab.setOnClickListener(this);
        downloadButton.setOnClickListener(v -> generateAndSavePDF());

        // * CORRECTED: Cast the view to MaterialToolbar before setting the listener *
        MaterialToolbar toolbar = findViewById(R.id.toolbar);
        toolbar.setNavigationOnClickListener(v -> finish());

        // Set initial state and generate blueprint
        selectTab(frequencyTab);
        generateBlueprint();
    }

    @Override
    public void onClick(View v) {
        if (v.getId() == R.id.frequency_tab) {
            selectTab(frequencyTab);
        } else if (v.getId() == R.id.important_tab) {
            selectTab(importantTab);
        } else if (v.getId() == R.id.predicted_tab) {
            selectTab(predictedTab);
        }
    }

    private void selectTab(TextView selectedTab) {
        // Reset all tabs
        frequencyTab.setBackgroundResource(R.drawable.tab_unselected_background);
        importantTab.setBackgroundResource(R.drawable.tab_unselected_background);
        predictedTab.setBackgroundResource(R.drawable.tab_unselected_background);
        frequencyTab.setTextColor(Color.BLACK);
        importantTab.setTextColor(Color.BLACK);
        predictedTab.setTextColor(Color.BLACK);

        frequencyContent.setVisibility(View.GONE);
        importantContent.setVisibility(View.GONE);
        predictedContent.setVisibility(View.GONE);

        // Set selected tab
        selectedTab.setBackgroundResource(R.drawable.tab_selected_background);
        selectedTab.setTextColor(Color.WHITE);

        if (selectedTab.getId() == R.id.frequency_tab) {
            frequencyContent.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.important_tab) {
            importantContent.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.predicted_tab) {
            predictedContent.setVisibility(View.VISIBLE);
        }
    }

    private void generateBlueprint() {
        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        GenerateBlueprintRequest request = new GenerateBlueprintRequest(userId);
        apiService.generateBlueprint(request).enqueue(new Callback<GenerateBlueprintResponse>() {
            @Override
            public void onResponse(Call<GenerateBlueprintResponse> call, Response<GenerateBlueprintResponse> response) {
                Log.d("GenerateBlueprintActivity", "API Response - Success: " + response.isSuccessful() + ", Body: " + (response.body() != null) + ", Status: " + (response.body() != null ? response.body().getStatus() : "null"));
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    Log.d("GenerateBlueprintActivity", "Blueprint generation successful, incrementing count");
                    GenerateBlueprintResponse.BlueprintData data = response.body().getData();
                    if (data != null) {
                        frequencyText = data.getFrequency() != null ? data.getFrequency() : "No frequency data.";
                        importantText = data.getImportant() != null ? data.getImportant() : "No important topics.";
                        predictedText = data.getPredicted() != null ? data.getPredicted() : "No predicted questions.";

                        tvFrequency.setText(frequencyText);
                        tvImportant.setText(importantText);
                        tvPredicted.setText(predictedText);

                        Toast.makeText(GenerateBlueprintActivity.this, "Blueprint Generated!", Toast.LENGTH_SHORT).show();

                        // Increment local blueprint count
                        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
                        int currentCount = prefs.getInt("local_blueprint_count", 0);
                        int newCount = currentCount + 1;
                        boolean saved = prefs.edit().putInt("local_blueprint_count", newCount).commit();
                        Log.d("GenerateBlueprintActivity", "Blueprint count incremented from " + currentCount + " to " + newCount + ", saved: " + saved);
                    } else {
                        Toast.makeText(GenerateBlueprintActivity.this, "Failed to get blueprint data.", Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(GenerateBlueprintActivity.this, "Failed to generate blueprint.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<GenerateBlueprintResponse> call, Throwable t) {
                Toast.makeText(GenerateBlueprintActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void generateAndSavePDF() {
        StringBuilder content = new StringBuilder();
        content.append("EXAM BLUEPRINT\n\n");

        content.append("FREQUENCY ANALYSIS\n");
        content.append(frequencyText).append("\n\n");

        content.append("IMPORTANT QUESTIONS\n");
        content.append(importantText).append("\n\n");

        content.append("PREDICTED QUESTIONS\n");
        content.append(predictedText).append("\n\n");

        PdfDocument document = new PdfDocument();
        int pageNumber = 1;
        int pageWidth = 595;
        int pageHeight = 842;
        int margin = 10;
        int textSize = 12;
        int lineHeight = (int) (textSize * 1.2f); // Approximate line height
        int maxLinesPerPage = (pageHeight - 2 * margin) / lineHeight;

        TextPaint textPaint = new TextPaint();
        textPaint.setColor(Color.BLACK);
        textPaint.setTextSize(textSize);

        String[] lines = content.toString().split("\n");
        int currentLine = 0;

        while (currentLine < lines.length) {
            PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create();
            PdfDocument.Page page = document.startPage(pageInfo);
            Canvas canvas = page.getCanvas();

            int y = margin + lineHeight;
            int linesOnPage = 0;

            while (currentLine < lines.length && linesOnPage < maxLinesPerPage) {
                String line = lines[currentLine];
                canvas.drawText(line, margin, y, textPaint);
                y += lineHeight;
                linesOnPage++;
                currentLine++;
            }

            document.finishPage(page);
            pageNumber++;
        }

        String fileName = "Blueprint_" + System.currentTimeMillis() + ".pdf";
        File file = new File(getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS), fileName);

        try {
            document.writeTo(new FileOutputStream(file));
            Toast.makeText(this, "PDF generated and saved! View it in Saved Items.", Toast.LENGTH_LONG).show();

            // Upload to server
            uploadPdfToServer(file, fileName);

        } catch (IOException e) {
            e.printStackTrace();
            Toast.makeText(this, "Error saving PDF", Toast.LENGTH_SHORT).show();
        }

        document.close();
    }

    private void uploadPdfToServer(File file, String fileName) {
        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        // Prepare multipart
        RequestBody userIdBody = RequestBody.create(okhttp3.MediaType.parse("text/plain"), String.valueOf(userId));
        RequestBody titleBody = RequestBody.create(okhttp3.MediaType.parse("text/plain"), "Generated Blueprint PDF");
        RequestBody frequencyBody = RequestBody.create(okhttp3.MediaType.parse("text/plain"), frequencyText);
        RequestBody importantBody = RequestBody.create(okhttp3.MediaType.parse("text/plain"), importantText);
        RequestBody predictedBody = RequestBody.create(okhttp3.MediaType.parse("text/plain"), predictedText);
        RequestBody fileBody = RequestBody.create(okhttp3.MediaType.parse("application/pdf"), file);
        MultipartBody.Part filePart = MultipartBody.Part.createFormData("file", fileName, fileBody);

        apiService.uploadGeneratedPdf(userIdBody, titleBody, frequencyBody, importantBody, predictedBody, filePart).enqueue(new Callback<ResponseBody>() {
            @Override
            public void onResponse(Call<ResponseBody> call, Response<ResponseBody> response) {
                if (response.isSuccessful()) {
                    Toast.makeText(GenerateBlueprintActivity.this, "PDF uploaded and saved to server!", Toast.LENGTH_SHORT).show();
                    // Delete local file after successful upload
                    if (file.exists()) {
                        file.delete();
                    }
                } else {
                    Toast.makeText(GenerateBlueprintActivity.this, "Failed to upload PDF to server", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ResponseBody> call, Throwable t) {
                Toast.makeText(GenerateBlueprintActivity.this, "Network error uploading PDF", Toast.LENGTH_SHORT).show();
            }
        });
    }
}