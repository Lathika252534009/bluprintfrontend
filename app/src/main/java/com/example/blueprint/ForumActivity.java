package com.example.blueprint;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.PopupMenu;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.Forum;
import com.example.blueprint.api.ForumListResponse;
import com.example.blueprint.api.ModerationRequest;
import com.example.blueprint.api.RetrofitClient;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.gson.Gson;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ForumActivity extends AppCompatActivity {

    private RecyclerView forumRecyclerView;
    private DiscussionAdapter discussionAdapter;
    private ActivityResultLauncher<Intent> newDiscussionLauncher;
    private List<Forum> forumList = new ArrayList<>();
    private ApiService apiService;
    private SharedPreferences sessionPrefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forum);

        forumRecyclerView = findViewById(R.id.forum_recyclerview);
        forumRecyclerView.setLayoutManager(new LinearLayoutManager(this));

        discussionAdapter = new DiscussionAdapter(forumList, this, this::onDiscussionClicked, this::onLikeClicked, this::onMoreClicked);
        forumRecyclerView.setAdapter(discussionAdapter);

        apiService = RetrofitClient.getApiService();
        sessionPrefs = getSharedPreferences("user_session", MODE_PRIVATE);

        newDiscussionLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == AppCompatActivity.RESULT_OK) {
                        loadForums();
                    }
                });

        findViewById(R.id.new_discussion_button).setOnClickListener(v -> {
            Intent intent = new Intent(ForumActivity.this, NewDiscussionActivity.class);
            newDiscussionLauncher.launch(intent);
        });

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        bottomNavigationView.setSelectedItemId(R.id.nav_forum);
        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.nav_blueprint) {
                startActivity(new Intent(getApplicationContext(), BlueprintActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_forum) {
                return true;
            } else if (itemId == R.id.nav_saved) {
                startActivity(new Intent(getApplicationContext(), SavedActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_splan) {
                startActivity(new Intent(getApplicationContext(), SplanActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.nav_profile) {
                startActivity(new Intent(getApplicationContext(), ProfileActivity.class));
                overridePendingTransition(0, 0);
                return true;
            }
            return false;
        });

        loadForums();
    }

    private void onDiscussionClicked(int position) {
        Forum forum = forumList.get(position);
        Intent intent = new Intent(ForumActivity.this, DiscussionDetailActivity.class);
        intent.putExtra("forum_id", forum.getId());
        intent.putExtra("discussion_title", forum.getTitle());
        startActivity(intent);
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadForums();
    }

    // *** CORRECTED ***
    private void onLikeClicked(int position) {
        Forum forum = forumList.get(position);
        boolean isNowLiked = !forum.isLiked();
        forum.setLiked(isNowLiked);

        // Use the safe getter to get the count as an int
        int currentLikes = forum.getLikes_countAsInt();
        // Calculate the new count
        int newLikes = isNowLiked ? currentLikes + 1 : currentLikes - 1;

        // Set the count back as a String to match the data model
        forum.setLikes_count(String.valueOf(newLikes));

        discussionAdapter.notifyItemChanged(position);
        likeForum(forum.getId(), position);
    }

    private void onMoreClicked(int position, View anchor) {
        if (position < 0 || position >= forumList.size()) return;
        Forum forum = forumList.get(position);
        int currentUid = sessionPrefs.getInt("user_id", -1);

        PopupMenu menu = new PopupMenu(this, anchor);
        menu.getMenu().add(0, 1, 0, "Report post");
        if (forum.getUser_id() > 0 && forum.getUser_id() != currentUid) {
            menu.getMenu().add(0, 2, 1, "Block user (" + forum.getUsername() + ")");
        }
        menu.setOnMenuItemClickListener(item -> {
            if (item.getItemId() == 1) {
                reportForum(forum);
                return true;
            } else if (item.getItemId() == 2) {
                confirmBlockUser(forum.getUser_id(), forum.getUsername());
                return true;
            }
            return false;
        });
        menu.show();
    }

    private void reportForum(Forum forum) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId <= 0) return;
        String[] reasons = {"Spam or misleading", "Harassment or abuse", "Hate speech or offensive", "Other inappropriate content"};
        new AlertDialog.Builder(this)
                .setTitle("Report Discussion")
                .setItems(reasons, (dialog, which) ->
                        apiService.moderateForum(String.valueOf(userId), ModerationRequest.report("forum", forum.getId(), reasons[which]))
                                .enqueue(new Callback<ApiResponse>() {
                                    @Override
                                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                                        Toast.makeText(ForumActivity.this,
                                                response.isSuccessful() ? "Post reported for moderator review within 24 hours." : "Failed to submit report.",
                                                Toast.LENGTH_LONG).show();
                                    }

                                    @Override
                                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                                        Toast.makeText(ForumActivity.this, "Network error while reporting post.", Toast.LENGTH_SHORT).show();
                                    }
                                }))
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void confirmBlockUser(int targetUserId, String username) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId <= 0 || targetUserId <= 0) return;
        new AlertDialog.Builder(this)
                .setTitle("Block " + username + "?")
                .setMessage("Posts and replies from this user will be hidden from your forum feed immediately.")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Block", (dialog, which) ->
                        apiService.moderateForum(String.valueOf(userId), ModerationRequest.block(targetUserId))
                                .enqueue(new Callback<ApiResponse>() {
                                    @Override
                                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                                        if (response.isSuccessful()) {
                                            Toast.makeText(ForumActivity.this, username + " has been blocked.", Toast.LENGTH_SHORT).show();
                                            loadForums();
                                        } else {
                                            Toast.makeText(ForumActivity.this, "Failed to block user.", Toast.LENGTH_SHORT).show();
                                        }
                                    }

                                    @Override
                                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                                        Toast.makeText(ForumActivity.this, "Network error while blocking user.", Toast.LENGTH_SHORT).show();
                                    }
                                }))
                .show();
    }

    private void loadForums() {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        apiService.getForums(String.valueOf(userId), "").enqueue(new Callback<ForumListResponse>() {
            @Override
            public void onResponse(@NonNull Call<ForumListResponse> call, @NonNull Response<ForumListResponse> response) {
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    List<Forum> newForums = response.body().getData();
                    forumList.clear();
                    if (newForums != null) {
                        forumList.addAll(newForums);
                    }
                    discussionAdapter.notifyDataSetChanged();
                } else {
                    String error = "Failed to load forums";
                    if (response.body() != null && response.body().getMessage() != null) {
                        error = "Error: " + response.body().getMessage();
                    } else if (response.errorBody() != null) {
                        try {
                            String errorBodyString = response.errorBody().string();
                             error = "Server error " + response.code() + ": " + (errorBodyString.length() > 150 ? errorBodyString.substring(0, 150) : errorBodyString);
                        } catch (IOException e) {
                            error = "Error parsing server response.";
                        }
                    }
                    Toast.makeText(ForumActivity.this, error, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<ForumListResponse> call, @NonNull Throwable t) {
                String detailedError = "Network request failed: " + t.getClass().getSimpleName() + " - " + t.getMessage();
                Toast.makeText(ForumActivity.this, detailedError, Toast.LENGTH_LONG).show();
            }
        });
    }

    private void likeForum(int forumId, int position) {
        int userId = sessionPrefs.getInt("user_id", -1);
        if (userId == -1) return;

        apiService.likeForum(String.valueOf(userId), "", forumId).enqueue(new Callback<com.example.blueprint.api.ApiResponse>() {
            @Override
            public void onResponse(@NonNull Call<com.example.blueprint.api.ApiResponse> call, @NonNull Response<com.example.blueprint.api.ApiResponse> response) {
                if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                    // Update with server values
                    Forum forum = forumList.get(position);
                    if (response.body().getLiked() != null) {
                        forum.setLiked(response.body().getLiked());
                    }
                    if (response.body().getLike_count() != null) {
                        forum.setLikes_count(String.valueOf(response.body().getLike_count()));
                    }
                    discussionAdapter.notifyItemChanged(position);
                }
            }

            @Override
            public void onFailure(@NonNull Call<com.example.blueprint.api.ApiResponse> call, @NonNull Throwable t) {
                // Revert the local change on failure
                Forum forum = forumList.get(position);
                boolean revertLiked = !forum.isLiked();
                forum.setLiked(revertLiked);
                int currentLikes = forum.getLikes_countAsInt();
                int revertLikes = revertLiked ? currentLikes + 1 : currentLikes - 1;
                forum.setLikes_count(String.valueOf(revertLikes));
                discussionAdapter.notifyItemChanged(position);
            }
        });
    }
}

class DiscussionAdapter extends RecyclerView.Adapter<DiscussionAdapter.DiscussionViewHolder> {

    private List<Forum> forums;
    private Context context;
    private OnDiscussionClickListener discussionClickListener;
    private OnLikeClickListener likeClickListener;
    private OnMoreClickListener moreClickListener;

    public DiscussionAdapter(List<Forum> forums, Context context, OnDiscussionClickListener discussionClickListener, OnLikeClickListener likeClickListener, OnMoreClickListener moreClickListener) {
        this.forums = forums;
        this.context = context;
        this.discussionClickListener = discussionClickListener;
        this.likeClickListener = likeClickListener;
        this.moreClickListener = moreClickListener;
    }

    @NonNull
    @Override
    public DiscussionViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.list_item_discussion, parent, false);
        return new DiscussionViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull DiscussionViewHolder holder, int position) {
        Forum forum = forums.get(position);
        holder.titleTextView.setText(forum.getTitle());
        holder.authorTextView.setText("by " + forum.getUsername());

        // *** CORRECTED: Use safe getters for all counts ***
        holder.repliesCountTextView.setText(forum.getReplies_countAsInt() + " replies");
        holder.viewsCountTextView.setText(String.valueOf(forum.getView_countAsInt()));
        int likes = forum.getLikes_countAsInt();
        holder.likesCountTextView.setText(forum.isLiked() ? likes + " likes" : "");

        holder.likesCountTextView.setCompoundDrawablesWithIntrinsicBounds(forum.isLiked() ? R.drawable.ic_heart_filled_red : R.drawable.ic_heart_outline, 0, 0, 0);

        holder.likesCountTextView.setOnClickListener(v -> {
            boolean isLiking = !forum.isLiked();
            if (isLiking) {
                holder.likesCountTextView.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_heart_green, 0, 0, 0);
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    likeClickListener.onLikeClick(holder.getAdapterPosition());
                }, 500);
            } else {
                likeClickListener.onLikeClick(holder.getAdapterPosition());
            }
        });

        holder.itemView.setOnClickListener(v -> discussionClickListener.onDiscussionClick(holder.getAdapterPosition()));
        if (holder.moreButton != null && moreClickListener != null) {
            holder.moreButton.setOnClickListener(v -> moreClickListener.onMoreClick(holder.getAdapterPosition(), v));
        }
    }

    @Override
    public int getItemCount() {
        return forums.size();
    }

    static class DiscussionViewHolder extends RecyclerView.ViewHolder {
        TextView titleTextView;
        TextView authorTextView;
        TextView likesCountTextView;
        TextView repliesCountTextView;
        TextView viewsCountTextView;
        TextView moreButton;

        public DiscussionViewHolder(@NonNull View itemView) {
            super(itemView);
            titleTextView = itemView.findViewById(R.id.discussion_title);
            authorTextView = itemView.findViewById(R.id.discussion_author);
            likesCountTextView = itemView.findViewById(R.id.likes_count);
            repliesCountTextView = itemView.findViewById(R.id.replies_count);
            viewsCountTextView = itemView.findViewById(R.id.views_count);
            moreButton = itemView.findViewById(R.id.discussion_more_button);
        }
    }

    interface OnDiscussionClickListener {
        void onDiscussionClick(int position);
    }

    interface OnLikeClickListener {
        void onLikeClick(int position);
    }

    interface OnMoreClickListener {
        void onMoreClick(int position, View anchor);
    }
}
