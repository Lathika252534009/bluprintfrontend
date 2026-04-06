package com.example.blueprint;

import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.RelativeLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class HelpCenterActivity extends AppCompatActivity {

    private TextView answer1, answer2, answer3, answer4, answer5, answer6, answer7, answer8;
    private ImageView arrow1, arrow2, arrow3, arrow4, arrow5, arrow6, arrow7, arrow8;
    private RelativeLayout question1Header, question2Header, question3Header, question4Header, question5Header, question6Header, question7Header, question8Header;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_help_center);

        findViewById(R.id.back_button).setOnClickListener(v -> finish());

        question1Header = findViewById(R.id.question1_header);
        answer1 = findViewById(R.id.answer1);
        arrow1 = findViewById(R.id.arrow1);

        question1Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer1.getVisibility() == View.GONE) {
                    answer1.setVisibility(View.VISIBLE);
                    arrow1.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer1.setVisibility(View.GONE);
                    arrow1.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question2Header = findViewById(R.id.question2_header);
        answer2 = findViewById(R.id.answer2);
        arrow2 = findViewById(R.id.arrow2);

        question2Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer2.getVisibility() == View.GONE) {
                    answer2.setVisibility(View.VISIBLE);
                    arrow2.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer2.setVisibility(View.GONE);
                    arrow2.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question3Header = findViewById(R.id.question3_header);
        answer3 = findViewById(R.id.answer3);
        arrow3 = findViewById(R.id.arrow3);

        question3Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer3.getVisibility() == View.GONE) {
                    answer3.setVisibility(View.VISIBLE);
                    arrow3.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer3.setVisibility(View.GONE);
                    arrow3.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question4Header = findViewById(R.id.question4_header);
        answer4 = findViewById(R.id.answer4);
        arrow4 = findViewById(R.id.arrow4);

        question4Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer4.getVisibility() == View.GONE) {
                    answer4.setVisibility(View.VISIBLE);
                    arrow4.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer4.setVisibility(View.GONE);
                    arrow4.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question5Header = findViewById(R.id.question5_header);
        answer5 = findViewById(R.id.answer5);
        arrow5 = findViewById(R.id.arrow5);

        question5Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer5.getVisibility() == View.GONE) {
                    answer5.setVisibility(View.VISIBLE);
                    arrow5.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer5.setVisibility(View.GONE);
                    arrow5.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question6Header = findViewById(R.id.question6_header);
        answer6 = findViewById(R.id.answer6);
        arrow6 = findViewById(R.id.arrow6);

        question6Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer6.getVisibility() == View.GONE) {
                    answer6.setVisibility(View.VISIBLE);
                    arrow6.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer6.setVisibility(View.GONE);
                    arrow6.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question7Header = findViewById(R.id.question7_header);
        answer7 = findViewById(R.id.answer7);
        arrow7 = findViewById(R.id.arrow7);

        question7Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer7.getVisibility() == View.GONE) {
                    answer7.setVisibility(View.VISIBLE);
                    arrow7.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer7.setVisibility(View.GONE);
                    arrow7.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });

        question8Header = findViewById(R.id.question8_header);
        answer8 = findViewById(R.id.answer8);
        arrow8 = findViewById(R.id.arrow8);

        question8Header.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (answer8.getVisibility() == View.GONE) {
                    answer8.setVisibility(View.VISIBLE);
                    arrow8.setImageResource(R.drawable.ic_arrow_up);
                } else {
                    answer8.setVisibility(View.GONE);
                    arrow8.setImageResource(R.drawable.ic_arrow_down);
                }
            }
        });
    }
}
