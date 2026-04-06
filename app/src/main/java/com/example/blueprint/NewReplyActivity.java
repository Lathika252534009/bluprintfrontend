package com.example.blueprint;

import android.content.Intent;
import android.os.Bundle;
import android.widget.EditText;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class NewReplyActivity extends AppCompatActivity {

    private EditText replyContentEditText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_new_reply);

        replyContentEditText = findViewById(R.id.reply_content_edittext);
        replyContentEditText.requestFocus();

        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        TextView postButton = findViewById(R.id.post_button);
        postButton.setOnClickListener(v -> {
            String reply = replyContentEditText.getText().toString().trim();
            if (reply.isEmpty()) {
                replyContentEditText.setError("Reply cannot be empty");
                return;
            }

            // Send a success result back to the ForumActivity
            setResult(RESULT_OK);
            finish();
        });
    }
}