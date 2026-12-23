"""Base Page Object with explicit waits for Android UiAutomator2."""

from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


class BasePage:
    PKG = "com.example.blueprint"

    def __init__(self, driver, timeout: int = 10):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)

    @classmethod
    def rid(cls, resource_name: str) -> str:
        return f"{cls.PKG}:id/{resource_name}"

    def find_id(self, resource_name: str):
        from appium.webdriver.common.appiumby import AppiumBy

        return self.wait.until(
            EC.presence_of_element_located((AppiumBy.ID, self.rid(resource_name)))
        )

    def tap_id(self, resource_name: str) -> None:
        from appium.webdriver.common.appiumby import AppiumBy

        el = self.wait.until(
            EC.element_to_be_clickable((AppiumBy.ID, self.rid(resource_name)))
        )
        el.click()

    def type_id(self, resource_name: str, text: str) -> None:
        el = self.find_id(resource_name)
        el.clear()
        el.send_keys(text)

    def is_visible_id(self, resource_name: str, timeout: int = 5) -> bool:
        from appium.webdriver.common.appiumby import AppiumBy

        try:
            WebDriverWait(self.driver, timeout).until(
                EC.visibility_of_element_located((AppiumBy.ID, self.rid(resource_name)))
            )
            return True
        except Exception:
            return False

    def current_activity(self) -> str:
        return self.driver.current_activity or ""
