package com.example.blueprint.api;

import android.content.Context;
import android.content.SharedPreferences;

import com.example.blueprint.BuildConfig;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

import java.io.IOException;

import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitClient {

    // Configured via BuildConfig.API_BASE_URL in app/build.gradle.kts.
    // Override release URL with: -PBLUEPRINT_API_BASE_URL=https://10.106.203.6/blueprint/
    private static final String BASE_URL = BuildConfig.API_BASE_URL;

    private static Retrofit retrofit;
    private static Context appContext;

    
    public static void init(Context context) {
        appContext = context.getApplicationContext();
    }

    public static Retrofit getClient() {

        if (retrofit == null) {
            // Use a lenient GSON parser to prevent crashes on malformed JSON
            Gson gson = new GsonBuilder()
                    .setLenient()
                    .create();

            OkHttpClient client = new OkHttpClient.Builder()
                    .addInterceptor(new Interceptor() {
                        @Override
                        public okhttp3.Response intercept(Chain chain) throws IOException {
                            Request original = chain.request();
                            Request.Builder requestBuilder = original.newBuilder();

                            if (appContext != null) {
                                SharedPreferences prefs = appContext.getSharedPreferences("user_session", Context.MODE_PRIVATE);
                                int userId = prefs.getInt("user_id", 0);
                                if (userId > 0) {
                                    requestBuilder.addHeader("User-Id", String.valueOf(userId));
                                }
                            }

                            Request request = requestBuilder.build();
                            return chain.proceed(request);
                        }
                    })
                    .build();

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .client(client)
                    .addConverterFactory(GsonConverterFactory.create(gson))
                    .build();
        }
        return retrofit;
    }

    public static ApiService getApiService() {
        return getClient().create(ApiService.class);
    }

    public static ScheduleApiService getScheduleApiService() {
        return getClient().create(ScheduleApiService.class);
    }
}
