# Isolated Espresso Test Templates (`com.example.blueprint`)

These Espresso UI tests are kept strictly inside `testing/mobile/espresso/` to preserve `app/` and `app/build.gradle.kts` untouched.

All resource IDs referenced (`R.id.*`) are verified against `app/src/main/res/layout/*.xml` and `app/src/main/res/menu/*.xml` by running:

```powershell
py testing\mobile\verify_mobile_static.py
```

## Executing on an Android Emulator / Device

Copy the desired `.java` file(s) into `app/src/androidTest/java/com/example/blueprint/` on a test branch, start an Android emulator or attach a USB device, and run:

```powershell
.\gradlew.bat connectedDebugAndroidTest
```

Remove or keep the copied files on the dedicated QA branch if you want `app/` completely clean.
