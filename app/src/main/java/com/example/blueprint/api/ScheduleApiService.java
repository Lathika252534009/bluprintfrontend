package com.example.blueprint.api;

import com.example.blueprint.model.ScheduleResponse;

import retrofit2.Call;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.POST;
import retrofit2.http.Body;
import retrofit2.http.Query;

public interface ScheduleApiService {

    @GET("api/schedules.php")
    Call<ScheduleResponse> getSchedule(
            @Header("User-Id") String userId,
            @Query("type") String type
    );

    @POST("api/schedules.php")
    Call<ApiResponse> saveSchedule(
            @Header("User-Id") String userId,
            @Body SaveScheduleRequest saveScheduleRequest
    );
}
