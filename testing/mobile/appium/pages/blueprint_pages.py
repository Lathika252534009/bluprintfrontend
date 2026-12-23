"""Concrete Page Objects mapped to real resource IDs in com.example.blueprint."""

from .base_page import BasePage


class LoginPage(BasePage):
    def login(self, email: str, password: str) -> None:
        self.type_id("email_edittext", email)
        self.type_id("password_edittext", password)
        self.tap_id("login_button")

    def open_signup(self) -> None:
        self.tap_id("signup_prompt")

    def open_forgot_password(self) -> None:
        self.tap_id("forgot_password")


class SignupPage(BasePage):
    def fill_form(
        self,
        username: str = "",
        email: str = "",
        password: str = "",
        phone: str = "",
        institution: str = "",
        class_department: str = "",
        academic_year: str = "",
    ) -> None:
        self.type_id("username_edittext", username)
        self.type_id("email_edittext", email)
        self.type_id("password_edittext", password)
        self.type_id("phone_edittext", phone)
        self.type_id("institution_edittext", institution)
        self.type_id("class_department_edittext", class_department)
        self.type_id("academic_year_edittext", academic_year)

    def submit(self) -> None:
        self.tap_id("signup_button")


class BlueprintDashboardPage(BasePage):
    def open_scanner(self) -> None:
        self.tap_id("syllabus_scanner_button")

    def open_analyze_past_papers(self) -> None:
        self.tap_id("analyze_past_papers_button")

    def open_generate_blueprint(self) -> None:
        self.tap_id("generate_blueprint_button")

    def open_settings(self) -> None:
        self.tap_id("settings_icon")

    def tap_nav(self, nav_id: str) -> None:
        # nav_blueprint, nav_forum, nav_saved, nav_splan, nav_profile
        self.tap_id(nav_id)


class ProfilePage(BasePage):
    def get_username(self) -> str:
        return self.find_id("user_name").text

    def get_email(self) -> str:
        return self.find_id("user_email").text

    def open_edit_profile(self) -> None:
        self.tap_id("edit_profile_row")

    def open_subscription(self) -> None:
        self.tap_id("subscription_card")


class SettingsPage(BasePage):
    def open_change_password(self) -> None:
        self.tap_id("change_password_button")

    def open_data_management(self) -> None:
        self.tap_id("data_management_button")

    def open_privacy_policy(self) -> None:
        self.tap_id("privacy_policy_button")

    def open_help_center(self) -> None:
        self.tap_id("help_center_button")

    def open_about(self) -> None:
        self.tap_id("about_us_button")

    def logout(self) -> None:
        self.tap_id("logout_button_settings")


class GenerateBlueprintPage(BasePage):
    def switch_tab(self, tab_id: str) -> None:
        # frequency_tab, important_tab, predicted_tab
        self.tap_id(tab_id)

    def tap_download_pdf(self) -> None:
        self.tap_id("download_button")
