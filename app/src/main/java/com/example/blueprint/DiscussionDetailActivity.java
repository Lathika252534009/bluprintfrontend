package com.example.blueprint;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.PopupMenu;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.blueprint.api.AddReplyRequest;
import com.example.blueprint.api.ApiResponse;
import com.example.blueprint.api.ApiService;
import com.example.blueprint.api.Forum;
import com.example.blueprint.api.ForumSingleResponse;
import com.example.blueprint.api.ModerationRequest;
import com.example.blueprint.api.Reply;
import com.example.blueprint.api.RetrofitClient;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DiscussionDetailActivity extends AppCompatActivity {

    private TextView discussionTitle, discussionContent, authorName;
    private RecyclerView repliesRecyclerView;
    private ReplyAdapter replyAdapter;
    private List<Reply> replyList = new ArrayList<>();
    private ApiService apiService;
    private int forumId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_discussion_detail);

        discussionTitle = findViewById(R.id.discussion_title);
        discussionContent = findViewById(R.id.discussion_content);
        authorName = findViewById(R.id.author_name);
        repliesRecyclerView = findViewById(R.id.replies_recycler_view);
        EditText replyInput = findViewById(R.id.reply_input);
        ImageButton sendButton = findViewById(R.id.send_button);

        repliesRecyclerView.setLayoutManager(new LinearLayoutManager(this));
        replyAdapter = new ReplyAdapter(replyList);
        repliesRecyclerView.setAdapter(replyAdapter);

        apiService = RetrofitClient.getApiService();
        replyAdapter.setApiService(apiService, getSharedPreferences("user_session", MODE_PRIVATE));
        replyAdapter.setOnBlockListener(this::loadDiscussionDetails);

        forumId = getIntent().getIntExtra("forum_id", -1);
        if (forumId == -1) {
            Toast.makeText(this, "Forum ID missing", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        loadDiscussionDetails();

        sendButton.setOnClickListener(v -> {
            String text = replyInput.getText().toString().trim();
            if (!text.isEmpty()) {
                postReply(text);
                replyInput.setText("");
            }
        });

        findViewById(R.id.back_button).setOnClickListener(v -> finish());
    }

    private void loadDiscussionDetails() {
        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);

        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        apiService.getForum(String.valueOf(userId), forumId)
                .enqueue(new Callback<ForumSingleResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<ForumSingleResponse> call,
                                           @NonNull Response<ForumSingleResponse> response) {

                        if (!response.isSuccessful() || response.body() == null) {
                            Toast.makeText(DiscussionDetailActivity.this,
                                    "Server error", Toast.LENGTH_SHORT).show();
                            return;
                        }

                        ForumSingleResponse res = response.body();

                        if (!"success".equals(res.getStatus())) {
                            Toast.makeText(DiscussionDetailActivity.this,
                                    res.getMessage(), Toast.LENGTH_SHORT).show();
                            return;
                        }

                        Forum forum = res.getData();
                        if (forum == null) return;

                        discussionTitle.setText(forum.getTitle());
                        discussionContent.setText(forum.getContent());
                        authorName.setText("by " + forum.getUsername());

                        replyList.clear();
                        if (forum.getReplies() != null) {
                            replyList.addAll(forum.getReplies());
                        }
                        replyAdapter.notifyDataSetChanged();
                    }

                    @Override
                    public void onFailure(@NonNull Call<ForumSingleResponse> call,
                                          @NonNull Throwable t) {
                        Toast.makeText(DiscussionDetailActivity.this,
                                "Network error: " + t.getMessage(),
                                Toast.LENGTH_SHORT).show();
                    }
                });
    }

    private void postReply(String content) {
        SharedPreferences prefs = getSharedPreferences("user_session", MODE_PRIVATE);
        int userId = prefs.getInt("user_id", -1);

        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            return;
        }

        AddReplyRequest request = new AddReplyRequest(content);

        apiService.addReply(String.valueOf(userId), forumId, request)
                .enqueue(new Callback<ApiResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<ApiResponse> call,
                                           @NonNull Response<ApiResponse> response) {

                        if (response.isSuccessful() && response.body() != null &&
                                "success".equals(response.body().getStatus())) {

                            Toast.makeText(DiscussionDetailActivity.this,
                                    "Reply posted", Toast.LENGTH_SHORT).show();
                            loadDiscussionDetails();
                        } else {
                            Toast.makeText(DiscussionDetailActivity.this,
                                    "Failed to post reply", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<ApiResponse> call,
                                          @NonNull Throwable t) {
                        Toast.makeText(DiscussionDetailActivity.this,
                                "Network error", Toast.LENGTH_SHORT).show();
                    }
                });
    }
}

class ReplyAdapter extends RecyclerView.Adapter<ReplyAdapter.ReplyViewHolder> {

    private List<Reply> replies;
    private ApiService apiService;
    private SharedPreferences prefs;
    private Runnable onBlockListener;

    public ReplyAdapter(List<Reply> replies) {
        this.replies = replies;
    }

    public void setApiService(ApiService apiService, SharedPreferences prefs) {
        this.apiService = apiService;
        this.prefs = prefs;
    }

    public void setOnBlockListener(Runnable onBlockListener) {
        this.onBlockListener = onBlockListener;
    }

    @NonNull
    @Override
    public ReplyViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.list_item_reply, parent, false);
        return new ReplyViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ReplyViewHolder holder, int position) {
        Reply reply = replies.get(position);
        holder.usernameTextView.setText(reply.getUsername());
        holder.contentTextView.setText(reply.getContent());
        holder.likesCountTextView.setText(reply.getLikes_countAsInt() + " likes");

        // Set like icon based on liked status
        holder.likeButton.setImageResource(reply.isLiked() ? R.drawable.ic_heart_filled_red : R.drawable.ic_heart_outline);

        // Handle like click
        holder.likeButton.setOnClickListener(v -> {
            int userId = prefs.getInt("user_id", -1);
            if (userId == -1) return;

            apiService.likeReply(String.valueOf(userId), reply.getId())
                    .enqueue(new Callback<ApiResponse>() {
                        @Override
                        public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                            if (response.isSuccessful() && response.body() != null && "success".equals(response.body().getStatus())) {
                                // Update with server values
                                reply.setLiked(response.body().getLiked() != null ? response.body().getLiked() : reply.isLiked());
                                if (response.body().getLikes_count() != null) {
                                    reply.setLikes_count(String.valueOf(response.body().getLikes_count()));
                                }
                                notifyItemChanged(position);
                            }
                        }

                        @Override
                        public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                            // Revert on failure
                            reply.setLiked(!reply.isLiked());
                            int currentLikes = reply.getLikes_countAsInt();
                            int revertLikes = reply.isLiked() ? currentLikes + 1 : currentLikes - 1;
                            reply.setLikes_count(String.valueOf(revertLikes));
                            notifyItemChanged(position);
                        }
                    });
        });

        if (holder.moreButton != null) {
            holder.moreButton.setOnClickListener(v -> {
                int currentUid = prefs.getInt("user_id", -1);
                PopupMenu menu = new PopupMenu(v.getContext(), v);
                menu.getMenu().add(0, 1, 0, "Report reply");
                if (reply.getUser_id() > 0 && reply.getUser_id() != currentUid) {
                    menu.getMenu().add(0, 2, 1, "Block user (" + reply.getUsername() + ")");
                }
                menu.setOnMenuItemClickListener(item -> {
                    if (item.getItemId() == 1) {
                        String[] reasons = {"Spam or misleading", "Harassment or abuse", "Hate speech or offensive", "Other inappropriate content"};
                        new AlertDialog.Builder(v.getContext())
                                .setTitle("Report Reply")
                                .setItems(reasons, (dialog, which) ->
                                        apiService.moderateForum(String.valueOf(currentUid), ModerationRequest.report("reply", reply.getId(), reasons[which]))
                                                .enqueue(new Callback<ApiResponse>() {
                                                    @Override
                                                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                                                        Toast.makeText(v.getContext(),
                                                                response.isSuccessful() ? "Reply reported for moderator review." : "Failed to report reply.",
                                                                Toast.LENGTH_SHORT).show();
                                                    }

                                                    @Override
                                                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                                                        Toast.makeText(v.getContext(), "Network error while reporting.", Toast.LENGTH_SHORT).show();
                                                    }
                                                }))
                                .setNegativeButton("Cancel", null)
                                .show();
                        return true;
                    } else if (item.getItemId() == 2) {
                        new AlertDialog.Builder(v.getContext())
                                .setTitle("Block " + reply.getUsername() + "?")
                                .setMessage("Posts and replies from this user will be hidden immediately.")
                                .setNegativeButton("Cancel", null)
                                .setPositiveButton("Block", (dialog, which) ->
                                        apiService.moderateForum(String.valueOf(currentUid), ModerationRequest.block(reply.getUser_id()))
                                                .enqueue(new Callback<ApiResponse>() {
                                                    @Override
                                                    public void onResponse(@NonNull Call<ApiResponse> call, @NonNull Response<ApiResponse> response) {
                                                        if (response.isSuccessful()) {
                                                            Toast.makeText(v.getContext(), reply.getUsername() + " blocked.", Toast.LENGTH_SHORT).show();
                                                            if (onBlockListener != null) onBlockListener.run();
                                                        }
                                                    }

                                                    @Override
                                                    public void onFailure(@NonNull Call<ApiResponse> call, @NonNull Throwable t) {
                                                        Toast.makeText(v.getContext(), "Network error.", Toast.LENGTH_SHORT).show();
                                                    }
                                                }))
                                .show();
                        return true;
                    }
                    return false;
                });
                menu.show();
            });
        }
    }

    @Override
    public int getItemCount() {
        return replies.size();
    }

    static class ReplyViewHolder extends RecyclerView.ViewHolder {
        TextView usernameTextView;
        TextView contentTextView;
        ImageView likeButton;
        TextView likesCountTextView;
        TextView moreButton;

        public ReplyViewHolder(@NonNull View itemView) {
            super(itemView);
            usernameTextView = itemView.findViewById(R.id.reply_username);
            contentTextView = itemView.findViewById(R.id.reply_content);
            likeButton = itemView.findViewById(R.id.reply_like_button);
            likesCountTextView = itemView.findViewById(R.id.reply_likes_count);
            moreButton = itemView.findViewById(R.id.reply_more_button);
        }
    }
}
