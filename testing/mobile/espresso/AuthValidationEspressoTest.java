package com.example.blueprint;

import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.closeSoftKeyboard;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

/**
 * Isolated Espresso test template for LoginActivity (MOB-036, MOB-037, MOB-038, MOB-043).
 * Kept in testing/mobile/espresso/ so app/ remains unmodified.
 */
@RunWith(AndroidJUnit4.class)
public class AuthValidationEspressoTest {

    @Rule
    public ActivityScenarioRule<LoginActivity> loginRule =
            new ActivityScenarioRule<>(LoginActivity.class);

    @Test
    public void loginControls_areDisplayed() {
        onView(withId(R.id.email_edittext)).check(matches(isDisplayed()));
        onView(withId(R.id.password_edittext)).check(matches(isDisplayed()));
        onView(withId(R.id.login_button)).check(matches(isDisplayed()));
        onView(withId(R.id.forgot_password)).check(matches(isDisplayed()));
        onView(withId(R.id.signup_prompt)).check(matches(isDisplayed()));
    }

    @Test
    public void emptyEmail_blocksSubmissionWithoutCrash() {
        onView(withId(R.id.email_edittext)).perform(replaceText(""), closeSoftKeyboard());
        onView(withId(R.id.password_edittext)).perform(replaceText("ValidPass@1"), closeSoftKeyboard());
        onView(withId(R.id.login_button)).perform(click());
        onView(withId(R.id.login_button)).check(matches(isDisplayed()));
    }

    @Test
    public void invalidEmail_blocksSubmissionWithoutCrash() {
        onView(withId(R.id.email_edittext)).perform(replaceText("bad-email"), closeSoftKeyboard());
        onView(withId(R.id.password_edittext)).perform(replaceText("ValidPass@1"), closeSoftKeyboard());
        onView(withId(R.id.login_button)).perform(click());
        onView(withId(R.id.login_button)).check(matches(isDisplayed()));
    }
}
