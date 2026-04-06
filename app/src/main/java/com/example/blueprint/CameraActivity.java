package com.example.blueprint;

import android.Manifest;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageProxy;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.ScanUploadRequest;
import com.google.common.util.concurrent.ListenableFuture;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import com.google.gson.Gson;
import com.google.gson.JsonSyntaxException;

import java.io.IOException;

import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CameraActivity extends AppCompatActivity {

    private static final String TAG = "CameraActivity";
    private PreviewView previewView;
    private ImageCapture imageCapture;
    private ListenableFuture<ProcessCameraProvider> cameraProviderFuture;
    private ApiService apiService;
    private View flashView;

    private final ActivityResultLauncher<String> requestPermissionLauncher = registerForActivityResult(
            new ActivityResultContracts.RequestPermission(),
            isGranted -> {
                if (isGranted) {
                    hidePermissionUI();
                    startCamera();
                } else {
                    showPermissionUI();
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_camera);

        previewView = findViewById(R.id.previewView);
        flashView = findViewById(R.id.flash_view);
        ImageButton captureButton = findViewById(R.id.capture_button);
        ImageButton backButton = findViewById(R.id.back_button);
        apiService = RetrofitClient.getApiService();

        Button tryAgainButton = findViewById(R.id.try_again_button);
        tryAgainButton.setOnClickListener(v -> requestPermissionLauncher.launch(Manifest.permission.CAMERA));

        backButton.setOnClickListener(v -> finish());
        captureButton.setOnClickListener(v -> captureImage());

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCamera();
        } else {
            requestPermissionLauncher.launch(Manifest.permission.CAMERA);
        }
    }

    private void startCamera() {
        cameraProviderFuture = ProcessCameraProvider.getInstance(this);
        cameraProviderFuture.addListener(() -> {
            try {
                ProcessCameraProvider cameraProvider = cameraProviderFuture.get();
                startCameraX(cameraProvider);
            } catch (Exception e) {
                Log.e(TAG, "Error starting camera", e);
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void startCameraX(ProcessCameraProvider cameraProvider) {
        Preview preview = new Preview.Builder().build();
        CameraSelector cameraSelector = new CameraSelector.Builder()
                .requireLensFacing(CameraSelector.LENS_FACING_BACK)
                .build();
        preview.setSurfaceProvider(previewView.getSurfaceProvider());

        imageCapture = new ImageCapture.Builder().build();
        cameraProvider.unbindAll();
        cameraProvider.bindToLifecycle(this, cameraSelector, preview, imageCapture);
    }

    private void captureImage() {
        if (imageCapture == null) return;

        flashView.setVisibility(View.VISIBLE);
        flashView.animate().alpha(1f).setDuration(100).withEndAction(() -> {
            flashView.animate().alpha(0f).setDuration(100).withEndAction(() -> flashView.setVisibility(View.GONE)).start();
        }).start();

        imageCapture.takePicture(ContextCompat.getMainExecutor(this), new ImageCapture.OnImageCapturedCallback() {
            @Override
            public void onCaptureSuccess(@NonNull ImageProxy image) {
                super.onCaptureSuccess(image);
                processImage(image);
            }
        });
    }

    private void processImage(ImageProxy imageProxy) {
        try {
            InputImage inputImage = InputImage.fromMediaImage(imageProxy.getImage(), imageProxy.getImageInfo().getRotationDegrees());
            TextRecognizer recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            recognizer.process(inputImage).addOnSuccessListener(visionText -> {
                // *** CORRECTED: Validate the recognized text ***
                String recognizedText = visionText.getText().trim();
                if (recognizedText.isEmpty()) {
                    Toast.makeText(CameraActivity.this, "No text found in the image. Please try again.", Toast.LENGTH_LONG).show();
                } else {
                    showRecognitionDialog(recognizedText);
                }
                imageProxy.close();
            }).addOnFailureListener(e -> {
                Toast.makeText(CameraActivity.this, "Text recognition failed", Toast.LENGTH_SHORT).show();
                imageProxy.close();
            });
        } catch (Exception e) {
            Log.e(TAG, "Image processing failed", e);
            imageProxy.close();
        }
    }

    private void showRecognitionDialog(String recognizedText) {
        View dialogView = getLayoutInflater().inflate(R.layout.dialog_recognized_text, null);
        EditText editText = dialogView.findViewById(R.id.recognized_text_view);
        Button copyButton = dialogView.findViewById(R.id.copy_button);
        Button uploadButton = dialogView.findViewById(R.id.upload_text_button);
        Button closeButton = dialogView.findViewById(R.id.close_button);

        editText.setText(recognizedText);

        AlertDialog dialog = new AlertDialog.Builder(this).setView(dialogView).create();

        copyButton.setOnClickListener(v -> {
            android.content.ClipboardManager clipboard = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            android.content.ClipData clip = android.content.ClipData.newPlainText("Recognized Text", editText.getText().toString());
            clipboard.setPrimaryClip(clip);
            Toast.makeText(this, "Text copied", Toast.LENGTH_SHORT).show();
        });

        uploadButton.setOnClickListener(v -> {
            String editedText = editText.getText().toString().trim();
            if (!editedText.isEmpty()) {
                uploadScannedText(editedText);
                dialog.dismiss();
            } else {
                Toast.makeText(this, "Text cannot be empty", Toast.LENGTH_SHORT).show();
            }
        });

        closeButton.setOnClickListener(v -> dialog.dismiss());
        dialog.show();
    }

    private void uploadScannedText(String text) {
        SharedPreferences sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "Login required", Toast.LENGTH_SHORT).show();
            return;
        }

        ScanUploadRequest request = new ScanUploadRequest(userId, text);

        apiService.uploadScannedText(request).enqueue(new Callback<ResponseBody>() {
            @Override
            public void onResponse(@NonNull Call<ResponseBody> call, @NonNull Response<ResponseBody> response) {
                try {
                    if (response.isSuccessful()) {
                        String responseString = response.body() != null ? response.body().string() : "";
                        ApiResponse apiResponse = new Gson().fromJson(responseString, ApiResponse.class);
                        if (apiResponse != null && "success".equals(apiResponse.getStatus())) {
                            Log.d("CameraActivity", "Scan upload successful, incrementing count");
                            Toast.makeText(CameraActivity.this, apiResponse.getMessage(), Toast.LENGTH_SHORT).show();

                            // Increment local scan count
                            SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
                            int currentCount = prefs.getInt("local_scan_count", 0);
                            int newCount = currentCount + 1;
                            boolean saved = prefs.edit().putInt("local_scan_count", newCount).commit();
                            Log.d("CameraActivity", "Scan count incremented from " + currentCount + " to " + newCount + ", saved: " + saved);

                            // *** CORRECTED: Signal success back to ScanActivity ***
                            setResult(RESULT_OK);
                            finish();
                        } else {
                            String message = (apiResponse != null) ? apiResponse.getMessage() : "Upload failed: Invalid server response.";
                            Toast.makeText(CameraActivity.this, message, Toast.LENGTH_LONG).show();
                        }
                    } else {
                        String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown server error";
                        Toast.makeText(CameraActivity.this, "Upload failed: " + errorBody, Toast.LENGTH_LONG).show();
                    }
                } catch (IOException | JsonSyntaxException e) {
                    Log.e(TAG, "Error parsing server response", e);
                    Toast.makeText(CameraActivity.this, "Error: Could not parse server response.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<ResponseBody> call, @NonNull Throwable t) {
                Toast.makeText(CameraActivity.this, "Network Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showPermissionUI() {
        TextView permissionText = findViewById(R.id.permission_text);
        Button tryAgainButton = findViewById(R.id.try_again_button);
        if (permissionText != null) permissionText.setVisibility(View.VISIBLE);
        if (tryAgainButton != null) tryAgainButton.setVisibility(View.VISIBLE);
    }

    private void hidePermissionUI() {
        TextView permissionText = findViewById(R.id.permission_text);
        Button tryAgainButton = findViewById(R.id.try_again_button);
        if (permissionText != null) permissionText.setVisibility(View.GONE);
        if (tryAgainButton != null) tryAgainButton.setVisibility(View.GONE);
    }
}
