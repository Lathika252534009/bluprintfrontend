"""Appium UI tests for launch, registration, login, logout, and session flows."""

import time
import pytest
from pages.blueprint_pages import BlueprintDashboardPage, LoginPage, SettingsPage, SignupPage


@pytest.mark.mobile
@pytest.mark.smoke
@pytest.mark.auth
def test_mob_003_splash_transitions_to_welcome(driver):
    """MOB-003: MainActivity splash transitions to WelcomeActivity after ~1500ms."""
    time.sleep(2.2)
    assert "WelcomeActivity" in (driver.current_activity or "")


@pytest.mark.mobile
@pytest.mark.auth
def test_mob_036_login_rejects_empty_email(driver):
    """MOB-036: LoginActivity blocks submit when email_edittext is empty."""
    page = LoginPage(driver)
    if not page.is_visible_id("login_button", timeout=6):
        pytest.skip("LoginActivity not directly visible from WelcomeActivity without navigation tap.")
    page.login("", "Password@1")
    assert "LoginActivity" in page.current_activity()


@pytest.mark.mobile
@pytest.mark.auth
def test_mob_037_login_rejects_invalid_email(driver):
    """MOB-037: LoginActivity blocks malformed email address."""
    page = LoginPage(driver)
    if not page.is_visible_id("login_button", timeout=6):
        pytest.skip("Navigate to LoginActivity first.")
    page.login("not-an-email", "Password@1")
    assert "LoginActivity" in page.current_activity()


@pytest.mark.mobile
@pytest.mark.auth
@pytest.mark.parametrize(
    "password",
    [
        "Ab1!xyz",       # MOB-020: < 8 chars
        "abcd123!@",     # MOB-021: no uppercase
        "Abcdefg!@",     # MOB-022: no digit
        "Abcdefg12",     # MOB-023: no special char
    ],
)
def test_mob_020_to_023_signup_password_complexity(driver, password):
    """MOB-020..023: SignupActivity enforces strong password complexity rules."""
    page = SignupPage(driver)
    if not page.is_visible_id("signup_button", timeout=6):
        pytest.skip("Navigate to SignupActivity first.")
    page.fill_form(
        username="QAStudent",
        email="qa.student@example.com",
        password=password,
        phone="9876543210",
        institution="QA College",
        class_department="MCA",
        academic_year="2025-2027",
    )
    page.submit()
    assert "SignupActivity" in page.current_activity()


@pytest.mark.mobile
@pytest.mark.smoke
@pytest.mark.auth
def test_mob_035_valid_login_and_logout(driver, test_credentials):
    """MOB-035 & MOB-048: Valid login opens BlueprintActivity; Settings logout returns to LoginActivity."""
    if not test_credentials["email"] or not test_credentials["password"]:
        pytest.skip("Set BLUEPRINT_EMAIL and BLUEPRINT_PASSWORD to run live login/logout test.")
    login = LoginPage(driver)
    login.login(test_credentials["email"], test_credentials["password"])
    dashboard = BlueprintDashboardPage(driver)
    assert dashboard.is_visible_id("generate_blueprint_button", timeout=10)
    dashboard.open_settings()
    settings = SettingsPage(driver)
    assert settings.is_visible_id("logout_button_settings", timeout=6)
    settings.logout()
    assert login.is_visible_id("login_button", timeout=6)
