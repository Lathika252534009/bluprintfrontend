// k6 Controlled Authentication & Registration Load Test (Staging Only)
// Distinguishes simulated virtual users (VUs) from actual registered MySQL users.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint -e TEST_EMAIL=qa@example.com -e TEST_PASSWORD=secret auth_load.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const TEST_EMAIL = __ENV.TEST_EMAIL || '';
const TEST_PASSWORD = __ENV.TEST_PASSWORD || '';

export const options = {
  stages: [
    { duration: '15s', target: 1 },
    { duration: '25s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: true }],
    http_req_duration: ['p(95)<1500'],
  },
};

export default function () {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };

  // Safe negative check that does not create DB rows
  const invalidPayload = JSON.stringify({ email: 'nonexistent.qa@example.com', password: 'WrongPassword@1' });
  const negRes = http.post(`${BASE}/login.php`, invalidPayload, { headers, tags: { endpoint: 'login_neg' } });
  check(negRes, {
    'login negative 200 JSON': (r) => r.status === 200 && r.headers['Content-Type']?.includes('json'),
  });

  // Optional valid login check when credentials are supplied via env vars (never hardcoded)
  if (TEST_EMAIL && TEST_PASSWORD) {
    const validPayload = JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD });
    const okRes = http.post(`${BASE}/login.php`, validPayload, { headers, tags: { endpoint: 'login_ok' } });
    check(okRes, {
      'login valid returns success': (r) => {
        try {
          return JSON.parse(r.body).status === 'success';
        } catch {
          return false;
        }
      },
    });
  }

  sleep(1.5);
}
