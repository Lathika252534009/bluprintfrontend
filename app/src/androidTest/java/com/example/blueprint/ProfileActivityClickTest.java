package com.example.blueprint;

import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

@RunWith(AndroidJUnit4.class)
public class ProfileActivityClickTest {

    @Rule
    public ActivityScenarioRule<ProfileActivity> activityRule = new ActivityScenarioRule<>(ProfileActivity.class);

    @Test
    public void clickEditProfileRow_noCrash() {
        // Perform clicks on both containers to ensure no crashes on click handling
        onView(withId(R.id.edit_profile_row)).perform(click());
        onView(withId(R.id.edit_profile_row_inner)).perform(click());
    }
}
