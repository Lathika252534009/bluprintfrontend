package com.example.blueprint;

import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

/**
 * Isolated Espresso test template for BlueprintActivity & SettingsActivity navigation
 * (MOB-095..MOB-110). Kept in testing/mobile/espresso/ so app/ remains unmodified.
 */
@RunWith(AndroidJUnit4.class)
public class NavigationAndProfileEspressoTest {

    @Rule
    public ActivityScenarioRule<BlueprintActivity> dashboardRule =
            new ActivityScenarioRule<>(BlueprintActivity.class);

    @Test
    public void dashboardPrimaryCardsAndNav_areDisplayed() {
        onView(withId(R.id.syllabus_scanner_button)).check(matches(isDisplayed()));
        onView(withId(R.id.analyze_past_papers_button)).check(matches(isDisplayed()));
        onView(withId(R.id.generate_blueprint_button)).check(matches(isDisplayed()));
        onView(withId(R.id.settings_icon)).check(matches(isDisplayed()));
        onView(withId(R.id.bottom_navigation)).check(matches(isDisplayed()));
    }

    @Test
    public void settingsIcon_opensSettingsActivity() {
        onView(withId(R.id.settings_icon)).perform(click());
        onView(withId(R.id.change_password_button)).check(matches(isDisplayed()));
        onView(withId(R.id.logout_button_settings)).check(matches(isDisplayed()));
    }
}
