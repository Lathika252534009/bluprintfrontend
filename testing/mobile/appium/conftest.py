"""
Pytest fixtures for Blueprint Android Appium UiAutomator2 automation.

Environment variables (all optional):
  APPIUM_SERVER_URL  default: http://127.0.0.1:4723
  ANDROID_DEVICE     default: emulator-5554
  ANDROID_APK_PATH   optional path to app-debug.apk (if not pre-installed)
  BLUEPRINT_EMAIL    test student email (for live authenticated tests)
  BLUEPRINT_PASSWORD test student password (for live authenticated tests)

When no Appium server is reachable, live UI tests skip cleanly with an
actionable message instead of failing unexpectedly.
"""

import os
import urllib.error
import urllib.request
import pytest


APPIUM_URL = os.getenv("APPIUM_SERVER_URL", "http://127.0.0.1:4723").rstrip("/")
APP_PACKAGE = "com.example.blueprint"
APP_ACTIVITY = ".MainActivity"


def _appium_server_ready(url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{url}/status", timeout=2) as resp:
            return resp.status == 200
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


@pytest.fixture(scope="session")
def appium_available() -> bool:
    return _appium_server_ready(APPIUM_URL)


@pytest.fixture(scope="function")
def driver(appium_available):
    if not appium_available:
        pytest.skip(
            f"Appium server not reachable at {APPIUM_URL}. "
            "Start Appium 2 (UiAutomator2) and an Android emulator to execute live device tests."
        )

    try:
        from appium import webdriver
        from appium.options.android import UiAutomator2Options
    except ImportError as exc:
        pytest.skip(f"Appium-Python-Client not installed: {exc}")

    options = UiAutomator2Options()
    options.platform_name = "Android"
    options.automation_name = "UiAutomator2"
    options.device_name = os.getenv("ANDROID_DEVICE", "emulator-5554")
    options.app_package = APP_PACKAGE
    options.app_activity = APP_ACTIVITY
    options.no_reset = False
    options.new_command_timeout = 120

    apk_path = os.getenv("ANDROID_APK_PATH")
    if apk_path:
        options.app = apk_path

    drv = webdriver.Remote(APPIUM_URL, options=options)
    drv.implicitly_wait(5)
    yield drv
    try:
        drv.quit()
    except Exception:
        pass


@pytest.fixture(scope="session")
def test_credentials() -> dict:
    return {
        "email": os.getenv("BLUEPRINT_EMAIL", ""),
        "password": os.getenv("BLUEPRINT_PASSWORD", ""),
    }
