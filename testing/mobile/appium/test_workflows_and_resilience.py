"""Appium UI tests for core workflows, tab switching, offline resilience, and lifecycle."""

import pytest
from pages.blueprint_pages import BlueprintDashboardPage, GenerateBlueprintPage, LoginPage


def _ensure_logged_in(driver, test_credentials):
    if not test_credentials["email"] or not test_credentials["password"]:
        pytest.skip("Set BLUEPRINT_EMAIL and BLUEPRINT_PASSWORD for authenticated mobile tests.")
    login = LoginPage(driver)
    if login.is_visible_id("login_button", timeout=5):
        login.login(test_credentials["email"], test_credentials["password"])


@pytest.mark.mobile
@pytest.mark.workflow
def test_mob_119_120_generate_blueprint_tabs(driver, test_credentials):
    """MOB-119, MOB-120 & MOB-242: GenerateBlueprintActivity switches all 3 tabs cleanly."""
    _ensure_logged_in(driver, test_credentials)
    dash = BlueprintDashboardPage(driver)
    dash.open_generate_blueprint()
    bp = GenerateBlueprintPage(driver)
    assert bp.is_visible_id("frequency_tab", timeout=10)
    bp.switch_tab("important_tab")
    assert bp.is_visible_id("important_content")
    bp.switch_tab("predicted_tab")
    assert bp.is_visible_id("predicted_content")
    bp.switch_tab("frequency_tab")
    assert bp.is_visible_id("frequency_content")


@pytest.mark.mobile
@pytest.mark.resilience
def test_mob_243_rotation_keeps_login_usable(driver):
    """MOB-243: Rotating device on LoginActivity does not crash."""
    login = LoginPage(driver)
    if not login.is_visible_id("login_button", timeout=6):
        pytest.skip("Navigate to LoginActivity first.")
    try:
        driver.orientation = "LANDSCAPE"
        assert login.is_visible_id("login_button", timeout=5)
    finally:
        driver.orientation = "PORTRAIT"
    assert login.is_visible_id("login_button", timeout=5)


@pytest.mark.mobile
@pytest.mark.resilience
def test_mob_245_background_and_resume_app(driver):
    """MOB-245: Backgrounding for 2 seconds and resuming keeps app stable."""
    driver.background_app(2)
    assert driver.current_package == "com.example.blueprint"
