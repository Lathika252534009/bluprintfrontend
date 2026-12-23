"""Appium UI tests for primary navigation, bottom tabs, profile, and settings."""

import pytest
from pages.blueprint_pages import BlueprintDashboardPage, LoginPage, ProfilePage, SettingsPage


def _ensure_logged_in(driver, test_credentials):
    if not test_credentials["email"] or not test_credentials["password"]:
        pytest.skip("Set BLUEPRINT_EMAIL and BLUEPRINT_PASSWORD for authenticated mobile tests.")
    login = LoginPage(driver)
    if login.is_visible_id("login_button", timeout=5):
        login.login(test_credentials["email"], test_credentials["password"])


@pytest.mark.mobile
@pytest.mark.profile
def test_mob_095_to_104_dashboard_and_bottom_nav(driver, test_credentials):
    """MOB-095..104: BlueprintActivity renders workflow cards and bottom nav navigates to all 5 tabs."""
    _ensure_logged_in(driver, test_credentials)
    dash = BlueprintDashboardPage(driver)
    assert dash.is_visible_id("syllabus_scanner_button")
    assert dash.is_visible_id("analyze_past_papers_button")
    assert dash.is_visible_id("generate_blueprint_button")

    for nav_id, expected_act in [
        ("nav_forum", "ForumActivity"),
        ("nav_saved", "SavedActivity"),
        ("nav_splan", "SplanActivity"),
        ("nav_profile", "ProfileActivity"),
        ("nav_blueprint", "BlueprintActivity"),
    ]:
        dash.tap_nav(nav_id)
        assert expected_act in dash.current_activity()


@pytest.mark.mobile
@pytest.mark.profile
def test_mob_067_to_073_profile_and_settings_navigation(driver, test_credentials):
    """MOB-067..073 & MOB-105..110: ProfileActivity and SettingsActivity sub-screens open cleanly."""
    _ensure_logged_in(driver, test_credentials)
    dash = BlueprintDashboardPage(driver)
    dash.tap_nav("nav_profile")
    profile = ProfilePage(driver)
    assert profile.is_visible_id("edit_profile_row")
    assert profile.is_visible_id("subscription_card")

    dash.tap_nav("nav_blueprint")
    dash.open_settings()
    settings = SettingsPage(driver)
    assert settings.is_visible_id("change_password_button")
    assert settings.is_visible_id("data_management_button")
    assert settings.is_visible_id("privacy_policy_button")
    assert settings.is_visible_id("help_center_button")
    assert settings.is_visible_id("about_us_button")
