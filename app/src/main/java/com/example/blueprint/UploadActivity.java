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
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.RetrofitClient;
import com.google.android.gms.tasks.Tasks;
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
import java.util.Map;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;
import retrofit2.Response;

public class UploadActivity extends AppCompatActivity {

    private LinearLayout dropZone;
    private LinearLayout selectedFilesContainer;
    private TextView selectedFilesTitle;
    private Button uploadButton;
    private CardView selectedFilesCard;
    private final List<Uri> selectedFiles = new ArrayList<>();
    private ApiService apiService;
    private SharedPreferences sessionPrefs;
    private static final String TAG = "UploadActivity";

    private final ActivityResultLauncher<Intent> filePickerLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                    if (result.getData().getClipData() != null) {
                        Toast.makeText(this, "Please select only one file.", Toast.LENGTH_SHORT).show();
                    } else if (result.getData().getData() != null) {
                        selectedFiles.clear();
                        selectedFiles.add(result.getData().getData());
                        updateSelectedFilesUI();
                    }
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_upload);

        dropZone = findViewById(R.id.drop_zone);
        selectedFilesContainer = findViewById(R.id.selected_files_container);
        selectedFilesTitle = findViewById(R.id.selected_files_title);
        uploadButton = findViewById(R.id.upload_button);
        selectedFilesCard = findViewById(R.id.selected_files_card);

        apiService = RetrofitClient.getApiService();
        sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
        dropZone.setOnClickListener(v -> openFilePicker());
        findViewById(R.id.clear_all_button).setOnClickListener(v -> {
            selectedFiles.clear();
            updateSelectedFilesUI();
        });

        uploadButton.setOnClickListener(v -> {
            if (selectedFiles.isEmpty()) {
                Toast.makeText(this, "Please select a file first.", Toast.LENGTH_SHORT).show();
            } else {
                startOcrAndPreviewFlow(selectedFiles.get(0));
            }
        });

        updateSelectedFilesUI();
    }

    private void openFilePicker() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        filePickerLauncher.launch(intent);
    }

    private void startOcrAndPreviewFlow(Uri fileUri) {
        Toast.makeText(this, "Extracting text...", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                String extractedText = extractTextFromFile(fileUri);
                runOnUiThread(() -> showEditableTextDialog(extractedText, fileUri));
            } catch (Exception e) {
                Log.e(TAG, "Text extraction failed", e);
                runOnUiThread(() -> Toast.makeText(this, "Failed to extract text: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    private String extractTextFromFile(Uri uri) throws Exception {
        ContentResolver resolver = getContentResolver();
        String mimeType = resolver.getType(uri);
        Bitmap bitmap;

        if ("application/pdf".equals(mimeType)) {
            bitmap = renderPdfToBitmap(uri);
        } else {
            bitmap = MediaStore.Images.Media.getBitmap(resolver, uri);
        }

        InputImage image = InputImage.fromBitmap(bitmap, 0);
        TextRecognizer recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        Text result = Tasks.await(recognizer.process(image));
        return result.getText();
    }

    private Bitmap renderPdfToBitmap(Uri uri) throws IOException {
        ParcelFileDescriptor pfd = getContentResolver().openFileDescriptor(uri, "r");
        if (pfd == null) throw new IOException("File descriptor not found");
        
        try (PdfRenderer renderer = new PdfRenderer(pfd)) {
            PdfRenderer.Page page = renderer.openPage(0);
            Bitmap bitmap = Bitmap.createBitmap(page.getWidth(), page.getHeight(), Bitmap.Config.ARGB_8888);
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            page.close();
            return bitmap;
        }
    }

    private void showEditableTextDialog(String extractedText, Uri fileUri) {
        ScrollView scrollView = new ScrollView(this);
        EditText editText = new EditText(this);
        editText.setText(extractedText);
        editText.setPadding(32, 32, 32, 32);
        editText.setGravity(Gravity.TOP);
        editText.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        scrollView.addView(editText);

        new AlertDialog.Builder(this)
                .setTitle("Edit Extracted Text")
                .setView(scrollView)
                .setCancelable(false)
                .setNegativeButton("Cancel", (dialog, which) -> dialog.dismiss())
                .setPositiveButton("Proceed Upload", (dialog, which) -> {
                    String editedText = editText.getText().toString();
                    uploadSyllabusToServer(editedText, fileUri);
                })
                .show();
    }

    private void uploadSyllabusToServer(String syllabusText, Uri fileUri) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "Please log in to upload.", Toast.LENGTH_SHORT).show();
            return;
        }

        Toast.makeText(this, "Uploading...", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                RequestBody syllabusTextBody = RequestBody.create(MediaType.parse("text/plain"), syllabusText);
                RequestBody userIdBody = RequestBody.create(MediaType.parse("text/plain"), String.valueOf(userId));

                byte[] fileBytes = getBytesFromUri(fileUri);
                String mimeType = getContentResolver().getType(fileUri) != null ? getContentResolver().getType(fileUri) : "application/octet-stream";
                RequestBody fileRequestBody = RequestBody.create(MediaType.parse(mimeType), fileBytes);
                MultipartBody.Part filePart = MultipartBody.Part.createFormData("file", getFileName(fileUri), fileRequestBody);

                Response<ResponseBody> response = apiService.uploadSyllabus(userIdBody, syllabusTextBody, filePart).execute();

                if (response.isSuccessful()) {
                    String responseString = response.body() != null ? response.body().string() : "";
                    ApiResponse apiResponse = new Gson().fromJson(responseString, ApiResponse.class);
                    
                    runOnUiThread(() -> {
                        if (apiResponse != null && "success".equals(apiResponse.getStatus())) {
                            Toast.makeText(this, "File uploaded and analyzed successfully", Toast.LENGTH_SHORT).show();

                            // *** CORRECTED: Signal success back to ScanActivity ***
                            setResult(RESULT_OK);
                            finish();
                            
                        } else {
                            String message = (apiResponse != null) ? apiResponse.getMessage() : "Upload failed: Invalid server response.";
                            Toast.makeText(this, message, Toast.LENGTH_LONG).show();
                        }
                    });

                } else {
                    String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown Server Error";
                    String finalErrorMessage = "Upload failed with code: " + response.code() + "\nError: " + errorBody;
                    runOnUiThread(() -> Toast.makeText(this, finalErrorMessage, Toast.LENGTH_LONG).show());
                }

            } catch (Exception e) {
                Log.e(TAG, "Upload Exception", e);
                runOnUiThread(() -> Toast.makeText(this, "Upload failed: " + e.getMessage(), Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    private byte[] getBytesFromUri(Uri uri) throws IOException {
        try (InputStream inputStream = getContentResolver().openInputStream(uri); ByteArrayOutputStream byteBuffer = new ByteArrayOutputStream()) {
            if (inputStream == null) throw new IOException("Unable to open stream for URI: " + uri);
            byte[] buffer = new byte[4096];
            int len;
            while ((len = inputStream.read(buffer)) != -1) {
                byteBuffer.write(buffer, 0, len);
            }
            return byteBuffer.toByteArray();
        }
    }
    
    private String getFileName(Uri uri) {
        String result = null;
        if (uri.getScheme().equals("content")) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (nameIndex != -1) {
                        result = cursor.getString(nameIndex);
                    }
                }
            }
        } else {
            result = uri.getPath();
            if (result != null) {
                int cut = result.lastIndexOf('/');
                if (cut != -1) {
                    result = result.substring(cut + 1);
                }
            }
        }
        return result != null ? result : "unknown_file";
    }

    private void updateSelectedFilesUI() {
        selectedFilesContainer.removeAllViews();

        int numFiles = selectedFiles.size();
        selectedFilesTitle.setText("SELECTED FILE (" + numFiles + ")");
        uploadButton.setText("UPLOAD FILE");
        selectedFilesCard.setVisibility(numFiles > 0 ? View.VISIBLE : View.GONE);

        for (Uri uri : selectedFiles) {
            View fileItem = LayoutInflater.from(this).inflate(R.layout.list_item_selected_file, selectedFilesContainer, false);
            TextView fileName = fileItem.findViewById(R.id.file_name);
            fileName.setText(getFileName(uri));
            fileItem.findViewById(R.id.file_size).setVisibility(View.GONE);
            ImageButton clearButton = fileItem.findViewById(R.id.clear_button);
            clearButton.setOnClickListener(v -> {
                selectedFiles.clear();
                updateSelectedFilesUI();
            });
            selectedFilesContainer.addView(fileItem);
        }
    }
}
