package com.example.blueprint.api;

import com.example.blueprint.model.ScheduleResponse;

import java.util.List;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Part;
import retrofit2.http.Query;

public interface ApiService {

    // ================= AUTH =================
    @POST("login.php")
    Call<ApiResponse> login(@Body LoginRequest request);

    @POST("signup.php")
    Call<ApiResponse> signup(@Body SignupRequest request);

    @POST("api/change_password.php")
    Call<ApiResponse> changePassword(@Body ChangePasswordRequest request);

    // ================= PROFILE =================
    @GET("api/profile.php")
    Call<ProfileResponse> getProfile(@Query("user_id") String userId);

    // *** CORRECTED: Added userId parameter to match the call in the Activity ***
    @PUT("api/profile.php")
    Call<ApiResponse> updateProfile(@Query("user_id") String userId, @Body UpdateProfileRequest request);

    @Multipart
    @POST("api/upload_profile_image.php") // Endpoint for image upload
    Call<ResponseBody> uploadProfileImage(@Part("user_id") RequestBody userId, @Part MultipartBody.Part file);


    // ================= FORUMS =================
    @GET("api/forums.php")
    Call<ForumListResponse> getForums(@Header("User-Id") String userId, @Header("Authorization") String auth);

    @GET("api/forums.php")
    Call<ForumSingleResponse> getForum(@Header("User-Id") String userId, @Query("id") int forumId);

    @POST("api/forums.php")
    Call<ApiResponse> createForum(@Header("User-Id") String userId, @Header("Authorization") String auth, @Body CreateForumRequest request);

    @POST("api/forums.php")
    Call<ApiResponse> likeForum(@Header("User-Id") String userId, @Header("Authorization") String auth, @Query("id") int forumId);


    // ================= REPLIES =================
    @POST("api/replies.php")
    Call<ApiResponse> addReply(@Header("User-Id") String userId, @Query("forum_id") int forumId, @Body AddReplyRequest request);

    @POST("api/replies.php")
    Call<ApiResponse> likeReply(@Header("User-Id") String userId, @Query("id") int replyId);


    // ================= PAST PAPERS =================
    @Multipart
    @POST("api/past_papers.php")
    Call<ResponseBody> uploadPastPaper(@Part("user_id") RequestBody userId, @Part("ocr_text") RequestBody ocrText, @Part MultipartBody.Part file);


    // ================= SYLLABUS =================
    @Multipart
    @POST("api/syllabus_upload.php")
    Call<ResponseBody> uploadSyllabus(@Part("user_id") RequestBody userId, @Part("syllabus_text") RequestBody syllabusText, @Part MultipartBody.Part file);


    // ================= SCAN =================
    @POST("api/scan.php")
    Call<ResponseBody> uploadScannedText(@Body ScanUploadRequest request);

    @GET("api/scan.php")
    Call<ScanListResponse> getScannedTexts(@Query("user_id") int userId);

    @PUT("api/scan.php")
    Call<ApiResponse> editScannedText(@Body EditScanRequest request);


    // ================= BLUEPRINT GENERATION =================
    @POST("api/generate_blueprint.php")
    Call<GenerateBlueprintResponse> generateBlueprint(@Body GenerateBlueprintRequest request);

    @GET("api/blueprints.php")
    Call<BlueprintListResponse> getBlueprints(@Header("User-Id") String userId);

    @GET("api/blueprints.php")
    Call<BlueprintResponse> getBlueprintDetails(@Query("id") String blueprintId);

    @GET("api/saved.php")
    Call<SavedItemsResponse> getSavedItems(@Header("User-Id") String userId);

    @POST("api/blueprints.php")
    Call<ApiResponse> createBlueprint(@Header("User-Id") String userId, @Body Blueprint blueprint);

    @Multipart
    @POST("api/upload_generated_pdf.php") // Assuming an endpoint for uploading generated PDFs
    Call<ResponseBody> uploadGeneratedPdf(@Part("user_id") RequestBody userId, @Part("title") RequestBody title, @Part("frequency") RequestBody frequency, @Part("important") RequestBody important, @Part("predicted") RequestBody predicted, @Part MultipartBody.Part file);

    @DELETE("api/blueprints.php")
    Call<ApiResponse> deleteBlueprint(@Query("id") int blueprintId);


    // ================= ACCOUNT DELETION & MODERATION =================
    @POST("api/delete_account.php")
    Call<ApiResponse> deleteAccount(@Header("User-Id") String userId, @Body DeleteAccountRequest request);

    @POST("api/forum_moderation.php")
    Call<ApiResponse> moderateForum(@Header("User-Id") String userId, @Body ModerationRequest request);
}