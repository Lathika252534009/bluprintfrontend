# Evidence-Backed Security Findings Log

All findings below are grounded in direct inspection of source files and configuration. **Zero** application files were modified. **No** exploit payloads were executed.

| ID | Severity | Location | Evidence | Recommended Remediation |
|---|---|---|---|---|
| **DEF-SEC-001** | High | `C:\xampp\htdocs\blueprint\api\blueprints.php` | `SELECT * FROM blueprints ORDER BY created_at DESC` returns all users' rows unfiltered (~`11.1 MB` observed live). | Filter by authenticated `user_id` and add pagination (`LIMIT`/`OFFSET`). |
| **DEF-SEC-002** | Critical | `C:\xampp\htdocs\blueprint\api\blueprints.php` | `PUT` and `DELETE` queries filter only `WHERE id = ?` with no `AND user_id = ?` ownership check (IDOR). | Enforce authenticated ownership (`WHERE id = ? AND user_id = ?`) and return `403`/`404`. |
| **DEF-SEC-003** | High | `C:\xampp\htdocs\blueprint\api\change_password.php` | Accepts `user_id` from JSON/POST body without verifying `User-Id` header or signed session token. | Derive caller identity strictly from a server-verified session/JWT. |
| **DEF-SEC-004** | Critical | Architecture (`apiClient.ts`, `RetrofitClient.java`, PHP APIs) | Authentication relies on client-supplied numeric `User-Id` header stored in `localStorage` / `SharedPreferences` (no JWT or server-side session token). | Migrate to signed server sessions (`HttpOnly`/`Secure`/`SameSite` cookies) or short-lived JWTs. |
| **DEF-SEC-005** | Medium | `C:\xampp\htdocs\blueprint\api\change_password.php` | Contains legacy plaintext comparison fallback when stored hash does not start with `$`. | Remove plaintext fallback and migrate any legacy accounts via forced reset. |
| **DEF-SEC-006** | Medium | `C:\xampp\htdocs\blueprint\signup.php` | `$debug = true;` enabled (echoes received payload/SQL details in responses). | Set `$debug = false;` in production. |
| **DEF-SEC-007** | Medium | `forums.php`, `scan.php`, `syllabus_upload.php`, `past_papers.php`, `schedules.php` | `ini_set('display_errors', 1);` enabled, risking HTML stack/path disclosure. | Set `display_errors = 0` and log errors server-side only. |
| **DEF-SEC-008** | High | `upload_profile_image.php`, `syllabus_upload.php`, `past_papers.php`, `upload_generated_pdf.php` | No server-side MIME/extension/size allowlist verification (`finfo_open` / `mime_content_type` absent). | Validate MIME type, extension allowlist, and max byte size; store with random UUID filename; block PHP execution in `uploads/`. |
| **DEF-SEC-009** | Medium | Upload endpoints (`mkdir(..., 0777, true)`) | Upload directories created with world-writable `0777` mode. | Use restrictive permissions (`0750` or `0755`). |
| **DEF-SEC-010** | Medium | `login.php`, `signup.php`, `generate_blueprint.php`, upload/forum APIs | No server-side rate limiting implemented. | Add Apache/reverse-proxy rate limiting and per-account throttling. |
| **DEF-SEC-MOB-007** | High | `app/src/main/AndroidManifest.xml` | `android:usesCleartextTraffic="true"` enabled globally. | Restrict cleartext HTTP to debug flavor via `network_security_config.xml`. |
| **DEF-SEC-MOB-008** | Medium | `app/src/main/AndroidManifest.xml` | `android:allowBackup="true"` enabled without excluding `user_session` prefs. | Set `android:allowBackup="false"` or exclude sensitive prefs in `backup_rules.xml`. |
