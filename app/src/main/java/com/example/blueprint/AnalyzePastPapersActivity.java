package com.example.blueprint;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.text.InputType;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.RetrofitClient;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.nl.languageid.LanguageIdentification;
import com.google.mlkit.nl.languageid.LanguageIdentifier;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import com.google.gson.Gson;
import com.google.gson.JsonSyntaxException;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;
import retrofit2.Response;

public class AnalyzePastPapersActivity extends AppCompatActivity {

    private static final String TAG = "AnalyzePastPapers";
    private LinearLayout dropZone, selectedFilesContainer;
    private TextView selectedFilesTitle;
    private Button uploadButton;

    private final List<Uri> selectedFiles = new ArrayList<>();
    private ApiService apiService;
    private SharedPreferences sessionPrefs;

    private interface OnTextEditedListener {
        void onProceed(String editedText);
    }

    private final ActivityResultLauncher<Intent> filePickerLauncher =
            registerForActivityResult(
                    new ActivityResultContracts.StartActivityForResult(),
                    result -> {
                        if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                            selectedFiles.clear();
                            ClipData clipData = result.getData().getClipData();
                            if (clipData != null) {
                                for (int i = 0; i < clipData.getItemCount(); i++) {
                                    selectedFiles.add(clipData.getItemAt(i).getUri());
                                }
                            } else if (result.getData().getData() != null) {
                                selectedFiles.add(result.getData().getData());
                            }
                            if (selectedFiles.size() < 2) {
                                Toast.makeText(this, "Please select at least two papers", Toast.LENGTH_SHORT).show();
                                selectedFiles.clear();
                            }
                            updateUI();
                        }
                    });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_analyze_past_papers);

        dropZone = findViewById(R.id.drop_zone);
        selectedFilesContainer = findViewById(R.id.selected_files_container);
        selectedFilesTitle = findViewById(R.id.selected_files_title);
        uploadButton = findViewById(R.id.upload_button);

        apiService = RetrofitClient.getApiService();
        sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);

        dropZone.setOnClickListener(v -> openFilePicker());
        uploadButton.setOnClickListener(v -> startPreviewFlow());
        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        updateUI();
    }

    private void openFilePicker() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/pdf", "image/jpeg", "image/png"});
        filePickerLauncher.launch(intent);
    }

    private void startPreviewFlow() {
        if (selectedFiles.size() < 2) {
            Toast.makeText(this, "Please select at least two papers.", Toast.LENGTH_SHORT).show();
            return;
        }

        Toast.makeText(this, "Analyzing text...", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                StringBuilder combinedText = new StringBuilder();
                for (Uri uri : selectedFiles) {
                    combinedText.append("====== ").append(getFileName(uri)).append(" ======\n");
                    combinedText.append(extractTextFromFile(uri));
                    combinedText.append("\n\n");
                }
                runOnUiThread(() -> showEditableTextDialog(combinedText.toString(), this::validateAndUpload));
            } catch (Exception e) {
                Log.e(TAG, "Text extraction failed", e);
                runOnUiThread(() -> Toast.makeText(this, "Failed to extract text: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    private void showEditableTextDialog(String extractedText, OnTextEditedListener listener) {
        ScrollView scrollView = new ScrollView(this);
        EditText editText = new EditText(this);
        editText.setText(extractedText);
        editText.setTextSize(14f);
        editText.setPadding(32, 32, 32, 32);
        editText.setMinLines(15);
        editText.setGravity(Gravity.TOP);
        editText.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        scrollView.addView(editText);

        new AlertDialog.Builder(this)
                .setTitle("Edit Extracted Text")
                .setView(scrollView)
                .setCancelable(false)
                .setNegativeButton("Cancel", (d, w) -> d.dismiss())
                .setPositiveButton("Proceed Upload", (d, w) -> listener.onProceed(editText.getText().toString()))
                .show();
    }

    private void validateAndUpload(String editedText) {
        String cleanedText = editedText.trim();
        if (cleanedText.length() < 50 || cleanedText.split("\\s+").length < 10) {
            Toast.makeText(this, "Document does not contain enough text.", Toast.LENGTH_LONG).show();
            return;
        }

        LanguageIdentifier languageIdentifier = LanguageIdentification.getClient();
        languageIdentifier.identifyLanguage(cleanedText)
                .addOnSuccessListener(languageCode -> {
                    if ("en".equals(languageCode)) {
                        proceedWithUpload(editedText);
                    } else {
                        Toast.makeText(this, "Only English documents are allowed.", Toast.LENGTH_LONG).show();
                    }
                })
                .addOnFailureListener(e -> {
                     Log.w(TAG, "Language detection failed, proceeding anyway.", e);
                    proceedWithUpload(editedText);
                });
    }

    private void proceedWithUpload(String textToAnalyze) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "Please login first", Toast.LENGTH_SHORT).show();
            return;
        }

        Toast.makeText(this, "Uploading files...", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                uploadFile(selectedFiles.get(0), userId, textToAnalyze);
                for (int i = 1; i < selectedFiles.size(); i++) {
                    uploadFile(selectedFiles.get(i), userId, "");
                }

                getSharedPreferences("user_prefs", MODE_PRIVATE).edit()
                        .putString("last_analyzed_past_paper_text", textToAnalyze)
                        .apply();

                runOnUiThread(() -> {
                    Toast.makeText(this, "Upload completed successfully", Toast.LENGTH_SHORT).show();
                    finish();
                });
            } catch (Exception e) {
                Log.e(TAG, "Upload failed", e);
                runOnUiThread(() -> Toast.makeText(this, "Upload failed: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    private String extractTextFromFile(Uri uri) throws Exception {
        String type = getContentResolver().getType(uri);
        Bitmap bitmap = "application/pdf".equals(type) ? renderPdf(uri) : MediaStore.Images.Media.getBitmap(getContentResolver(), uri);
        InputImage image = InputImage.fromBitmap(bitmap, 0);
        TextRecognizer recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        Text result = Tasks.await(recognizer.process(image));
        return result.getText();
    }

    private Bitmap renderPdf(Uri uri) throws IOException {
        try (ParcelFileDescriptor pfd = getContentResolver().openFileDescriptor(uri, "r")) {
            if (pfd == null) throw new IOException("Failed to open PDF");
            PdfRenderer renderer = new PdfRenderer(pfd);
            PdfRenderer.Page page = renderer.openPage(0);
            Bitmap bitmap = Bitmap.createBitmap(page.getWidth(), page.getHeight(), Bitmap.Config.ARGB_8888);
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            page.close();
            renderer.close();
            return bitmap;
        }
    }

    private void uploadFile(Uri uri, int userId, String ocrText) throws IOException {
        byte[] fileBytes;
        try (InputStream is = getContentResolver().openInputStream(uri); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
             if (is == null) throw new IOException("Could not open file: " + uri.toString());
            byte[] buffer = new byte[4096];
            int len;
            while ((len = is.read(buffer)) != -1) {
                baos.write(buffer, 0, len);
            }
            fileBytes = baos.toByteArray();
        }

        String mimeType = getContentResolver().getType(uri) != null ? getContentResolver().getType(uri) : "application/octet-stream";
        RequestBody fileBody = RequestBody.create(MediaType.parse(mimeType), fileBytes);
        MultipartBody.Part filePart = MultipartBody.Part.createFormData("file", getFileName(uri), fileBody);
        RequestBody userIdBody = RequestBody.create(MediaType.parse("text/plain"), String.valueOf(userId));
        RequestBody ocrTextBody = RequestBody.create(MediaType.parse("text/plain"), ocrText);

        Response<ResponseBody> response = apiService.uploadPastPaper(userIdBody, ocrTextBody, filePart).execute();

        if (!response.isSuccessful()) {
            String errorBody = "Unknown server error";
            if(response.errorBody() != null) {
                try {
                    errorBody = response.errorBody().string();
                } catch (IOException e) { /* Ignore */ }
            }
            throw new IOException("Upload failed: " + errorBody);
        }
    }

    private void updateUI() {
        selectedFilesContainer.removeAllViews();
        selectedFilesTitle.setText("SELECTED FILES (" + selectedFiles.size() + ")");
        uploadButton.setEnabled(selectedFiles.size() >= 2);

        LayoutInflater inflater = LayoutInflater.from(this);
        for (Uri uri : selectedFiles) {
            View view = inflater.inflate(R.layout.list_item_selected_file, selectedFilesContainer, false);
            ((TextView) view.findViewById(R.id.file_name)).setText(getFileName(uri));
            view.findViewById(R.id.clear_button).setOnClickListener(v -> {
                selectedFiles.remove(uri);
                updateUI();
            });
            selectedFilesContainer.addView(view);
        }
    }

    private String getFileName(Uri uri) {
        String fileName = null;
        if (ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if(nameIndex > -1) {
                       fileName = cursor.getString(nameIndex);
                    }
                }
            }
        }
        if (fileName == null) {
            fileName = uri.getLastPathSegment();
        }
        return fileName;
    }
}
