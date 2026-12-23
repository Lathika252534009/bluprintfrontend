// k6 Controlled Step-Up Stress Test (Staging Only — MANUAL EXECUTION ONLY)
// Gradually increases VUs with safety abort threshold to prevent host lockup.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint stress_staged.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const USER_ID = __ENV.TEST_USER_ID || '10';

export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '30s', target: 15 },
    { duration: '30s', target: 30 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 2 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.10', abortOnFail: true }],
    http_req_duration: ['p(95)<2500'],
  },
};

export default function () {
  const headers = { 'User-Id': USER_ID, Accept: 'application/json' };
  const r1 = http.get(`${BASE}/api/forums.php`, { headers });
  const r2 = http.get(`${BASE}/api/profile.php?user_id=${USER_ID}`, { headers });
  check(r1, { 'forums 200': (r) => r.status === 200 });
  check(r2, { 'profile 200': (r) => r.status === 200 });
  sleep(1);
}
