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
 * Isolated Espresso test template for GenerateBlueprintActivity tab interactions
 * (MOB-119, MOB-120, MOB-242). Kept in testing/mobile/espresso/ so app/ remains unmodified.
 */
@RunWith(AndroidJUnit4.class)
public class BlueprintWorkflowEspressoTest {

    @Rule
    public ActivityScenarioRule<GenerateBlueprintActivity> generatorRule =
            new ActivityScenarioRule<>(GenerateBlueprintActivity.class);

    @Test
    public void tabsAndDownloadButton_switchCleanly() {
        onView(withId(R.id.frequency_tab)).check(matches(isDisplayed()));
        onView(withId(R.id.important_tab)).perform(click());
        onView(withId(R.id.important_content)).check(matches(isDisplayed()));
        onView(withId(R.id.predicted_tab)).perform(click());
        onView(withId(R.id.predicted_content)).check(matches(isDisplayed()));
        onView(withId(R.id.frequency_tab)).perform(click());
        onView(withId(R.id.frequency_content)).check(matches(isDisplayed()));
        onView(withId(R.id.download_button)).check(matches(isDisplayed()));
    }
}
