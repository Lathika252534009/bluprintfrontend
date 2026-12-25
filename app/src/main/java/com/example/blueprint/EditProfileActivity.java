package com.example.blueprint;

// CORRECTED: Added all missing imports
import android.Manifest;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Log;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.ProfileData;
import com.example.blueprint.api.ProfileResponse;
import com.example.blueprint.api.RetrofitClient;
import com.example.blueprint.api.UpdateProfileRequest;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import com.bumptech.glide.Glide;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

public class EditProfileActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_REQUEST = 1;
    private static final int REQUEST_READ_STORAGE = 2;
    private static final String TAG = "EditProfileActivity";

    private EditText editFullname, editEmail, editPhone, editInstitution, editClassDepartment, editAcademicYear;
    private ImageView editAvatar;
    private SharedPreferences userSessionPrefs;
    private ApiService apiService;
    private boolean imageChanged = false;
    private Uri selectedImageUri = null;
    private String loadedAvatarPath = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_profile);

        // Initialize RetrofitClient
        RetrofitClient.init(this);

        userSessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);
        apiService = RetrofitClient.getApiService();

        // Bind views with null checks
        editFullname = findViewById(R.id.edit_fullname);
        editEmail = findViewById(R.id.edit_email);
        editPhone = findViewById(R.id.edit_phone);
        editInstitution = findViewById(R.id.edit_institution);
        editClassDepartment = findViewById(R.id.edit_class_department);
        editAcademicYear = findViewById(R.id.edit_academic_year);
        editAvatar = findViewById(R.id.edit_avatar);

        // Check if critical views are null
        if (editFullname == null || editEmail == null || editAvatar == null) {
            Toast.makeText(this, "Error: Layout not properly loaded", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        loadProfileData();

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
        findViewById(R.id.cancel_button).setOnClickListener(v -> finish());
        findViewById(R.id.camera_icon).setOnClickListener(v -> openGallery());
        findViewById(R.id.save_changes_button).setOnClickListener(v -> saveProfileData());
    }

    private void loadProfileData() {
        int userId = userSessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        apiService.getProfile(String.valueOf(userId)).enqueue(new Callback<ProfileResponse>() {
            @Override
            public void onResponse(Call<ProfileResponse> call, Response<ProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    ProfileData data = response.body().getData();
                    if(data != null) {
                        // Load from SharedPreferences first, then override with API data if available
                        SharedPreferences profilePrefs = getSharedPreferences("user_session", MODE_PRIVATE);

                        if (editFullname != null) {
                            String username = profilePrefs.getString("username", "");
                            if (data.getUsername() != null && !data.getUsername().isEmpty()) username = data.getUsername();
                            editFullname.setText(username);
                        }
                        if (editEmail != null) {
                            String email = profilePrefs.getString("email", "");
                            if (data.getEmail() != null && !data.getEmail().isEmpty()) email = data.getEmail();
                            editEmail.setText(email);
                        }
                        if (editPhone != null) {
                            String phone = profilePrefs.getString("phone", "");
                            if (data.getPhone() != null && !data.getPhone().isEmpty()) phone = data.getPhone();
                            editPhone.setText(phone);
                        }
                        if (editInstitution != null) {
                            String institution = profilePrefs.getString("institution", "");
                            if (data.getInstitution() != null && !data.getInstitution().isEmpty()) institution = data.getInstitution();
                            editInstitution.setText(institution);
                        }
                        if (editClassDepartment != null) {
                            String classDept = profilePrefs.getString("class_department", "");
                            if (data.getClass_department() != null && !data.getClass_department().isEmpty()) classDept = data.getClass_department();
                            editClassDepartment.setText(classDept);
                        }
                        if (editAcademicYear != null) {
                            String academicYear = profilePrefs.getString("academic_year", "");
                            if (data.getAcademic_year() != null && !data.getAcademic_year().isEmpty()) academicYear = data.getAcademic_year();
                            editAcademicYear.setText(academicYear);
                        }
                        // Load existing avatar via BuildConfig.API_BASE_URL (10.106.203.6 in debug)
                        loadedAvatarPath = data.getAvatar_path();
                        if (loadedAvatarPath != null && !loadedAvatarPath.isEmpty()) {
                            if (editAvatar != null) {
                                String avatarUrl = resolveAvatarUrl(loadedAvatarPath);
                                Glide.with(EditProfileActivity.this)
                                    .load(avatarUrl + "?t=" + System.currentTimeMillis())
                                    .placeholder(R.drawable.ic_profile)
                                    .error(R.drawable.ic_profile)
                                    .circleCrop()
                                    .into(editAvatar);
                            }
                            // Save avatar path to shared preferences
                            SharedPreferences.Editor editor = userSessionPrefs.edit();
                            editor.putString("avatar_path", loadedAvatarPath);
                            editor.apply();
                        } else {
                            if (editAvatar != null) {
                                editAvatar.setImageResource(R.drawable.ic_profile);
                            }
                        }
                    }
                } else {
                    Toast.makeText(EditProfileActivity.this, "Failed to load profile", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ProfileResponse> call, Throwable t) {
                Toast.makeText(EditProfileActivity.this, "Network error", Toast.LENGTH_SHORT).show();
            }
        });
    }
    private void saveProfileData() {
        if (editFullname == null || editEmail == null || editPhone == null ||
                editInstitution == null || editClassDepartment == null || editAcademicYear == null) {
            Toast.makeText(this, "Error: Form not properly loaded", Toast.LENGTH_SHORT).show();
            return;
        }

        String username = editFullname.getText().toString().trim();
        String email = editEmail.getText().toString().trim();
        String phone = editPhone.getText().toString().trim();
        String institution = editInstitution.getText().toString().trim();
        String classDepartment = editClassDepartment.getText().toString().trim();
        String academicYear = editAcademicYear.getText().toString().trim();

        if (imageChanged && selectedImageUri != null) {
            uploadImage(selectedImageUri, username, email, phone, institution, classDepartment, academicYear);
        } else {
            // Preserve the avatar path loaded from the server when not uploading a new image
            String existingAvatarPath = (loadedAvatarPath != null && !loadedAvatarPath.isEmpty())
                ? loadedAvatarPath
                : userSessionPrefs.getString("avatar_path", null);
            Log.d(TAG, "Preserving existing avatar path: '" + existingAvatarPath + "'");
            updateProfile(existingAvatarPath, username, email, phone, institution, classDepartment, academicYear);
        }
    }

    private String resolveAvatarUrl(String avatarPath) {
        String trimmed = avatarPath.trim();
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            int idx = trimmed.indexOf("/uploads/");
            if (idx >= 0) {
                return BuildConfig.API_BASE_URL + trimmed.substring(idx + 1);
            }
            return trimmed;
        }
        String normalized = trimmed.startsWith("/") ? trimmed.substring(1) : trimmed;
        return BuildConfig.API_BASE_URL + normalized;
    }

    private void uploadImage(Uri imageUri, String username, String email, String phone, String institution, String classDepartment, String academicYear) {
        File file = getFileFromUri(imageUri);
        if (file == null) {
            Toast.makeText(this, "Failed to process image file.", Toast.LENGTH_SHORT).show();
            return;
        }

        String mimeType = getContentResolver().getType(imageUri);
        if (mimeType == null) {
            mimeType = "image/jpeg"; // Default
        }
        RequestBody requestFile = RequestBody.create(MediaType.parse(mimeType), file);
        MultipartBody.Part body = MultipartBody.Part.createFormData("file", file.getName(), requestFile);
        RequestBody userIdBody = RequestBody.create(String.valueOf(userSessionPrefs.getInt("user_id", -1)), MediaType.parse("text/plain"));

        apiService.uploadProfileImage(userIdBody, body).enqueue(new Callback<okhttp3.ResponseBody>() {
            @Override
            public void onResponse(Call<okhttp3.ResponseBody> call, Response<okhttp3.ResponseBody> response) {
                if (response.isSuccessful() && response.body() != null) {
                    try {
                        String responseBody = response.body().string();
                        Log.d(TAG, "Upload response body: " + responseBody);
                        JSONObject json = new JSONObject(responseBody);
                        String filePath = json.getString("file_path");
                        Log.d(TAG, "Parsed filePath from upload response: '" + filePath + "'");
                        updateProfile(filePath, username, email, phone, institution, classDepartment, academicYear);
                    } catch (Exception e) {
                        Log.e(TAG, "Error parsing upload response: " + e.getMessage());
                        updateProfile(null, username, email, phone, institution, classDepartment, academicYear);
                    }
                } else {
                    Log.e(TAG, "Upload failed with code: " + response.code());
                    Toast.makeText(EditProfileActivity.this, "Image upload failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<okhttp3.ResponseBody> call, Throwable t) {
                Toast.makeText(EditProfileActivity.this, "Image upload error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateProfile(String avatarPath, String username, String email, String phone, String institution, String classDepartment, String academicYear) {
        int userId = userSessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        Log.d(TAG, "updateProfile called with avatarPath: '" + avatarPath + "' for user: " + userId);

        UpdateProfileRequest request = new UpdateProfileRequest(username, email, phone, institution, classDepartment, academicYear, "", avatarPath, new HashMap<>());
        Log.d(TAG, "UpdateProfileRequest created with avatar_path: '" + request.getAvatar_path() + "'");

        apiService.updateProfile(String.valueOf(userId), request).enqueue(new Callback<ApiResponse>() {
            @Override
            public void onResponse(Call<ApiResponse> call, Response<ApiResponse> response) {
                Log.d(TAG, "Profile update response: " + response.code() + " - " + (response.body() != null ? response.body().getStatus() : "null"));
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    // Update local SharedPreferences with new avatar_path
                    SharedPreferences.Editor editor = userSessionPrefs.edit();
                    if (avatarPath != null) {
                        editor.putString("avatar_path", avatarPath);
                        Log.d(TAG, "Updated local avatar_path to: '" + avatarPath + "'");
                    }
                    editor.apply();
                    Toast.makeText(EditProfileActivity.this, "Profile updated!", Toast.LENGTH_SHORT).show();
                    
                    // Reload profile data before finishing to ensure avatar is loaded
                    loadProfileData();
                    
                    // Finish after a short delay to allow image to load
                    editAvatar.postDelayed(() -> finish(), 1500);
                } else {
                    Toast.makeText(EditProfileActivity.this, "Update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ApiResponse> call, Throwable t) {
                Log.e(TAG, "Profile update network error: " + t.getMessage());
                Toast.makeText(EditProfileActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private File getFileFromUri(Uri uri) {
        File tempFile = null;
        try (InputStream inputStream = getContentResolver().openInputStream(uri)) {
            if (inputStream == null) {
                Log.e(TAG, "InputStream is null for URI: " + uri);
                return null;
            }
            String fileName = getFileName(uri);
            File cacheDir = getCacheDir();
            tempFile = new File(cacheDir, fileName);
            try (OutputStream outputStream = new FileOutputStream(tempFile)) {
                byte[] buffer = new byte[4 * 1024];
                int read;
                while ((read = inputStream.read(buffer)) != -1) {
                    outputStream.write(buffer, 0, read);
                }
                outputStream.flush();
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to create temp file from Uri", e);
            return null;
        }
        return tempFile;
    }

    private String getFileName(Uri uri) {
        String result = null;
        if (uri.getScheme().equals("content")) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (index != -1) {
                        result = cursor.getString(index);
                    }
                }
            }
        } else {
            result = uri.getPath();
            int cut = result.lastIndexOf('/');
            if (cut != -1) {
                result = result.substring(cut + 1);
            }
        }
        return result;
    }

    private void openGallery() {
        String permission;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permission = Manifest.permission.READ_MEDIA_IMAGES;
        } else {
            permission = Manifest.permission.READ_EXTERNAL_STORAGE;
        }

        if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{permission}, REQUEST_READ_STORAGE);
        } else {
            Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
            startActivityForResult(intent, PICK_IMAGE_REQUEST);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_IMAGE_REQUEST && resultCode == RESULT_OK && data != null) {
            selectedImageUri = data.getData();
            if (selectedImageUri != null && editAvatar != null) {
                Log.d(TAG, "Image selected from gallery: " + selectedImageUri);
                Glide.with(this)
                    .load(selectedImageUri)
                    .circleCrop()
                    .into(editAvatar);
                imageChanged = true;
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_READ_STORAGE) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                openGallery();
            } else {
                Toast.makeText(this, "Permission denied to access gallery", Toast.LENGTH_SHORT).show();
            }
        }
    }
}