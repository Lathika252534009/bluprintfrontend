// k6 Controlled Endurance / Soak Test (Staging Only — MANUAL EXECUTION ONLY)
// Low steady load (5 VUs) for 15 minutes to observe latency drift & memory leaks.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint -e SOAK_DURATION=15m soak_controlled.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const USER_ID = __ENV.TEST_USER_ID || '10';
const SOAK_DURATION = __ENV.SOAK_DURATION || '15m';

export const options = {
  stages: [
    { duration: '1m', target: 5 },
    { duration: SOAK_DURATION, target: 5 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.01', abortOnFail: true }],
    http_req_duration: ['p(95)<800'],
  },
};

export default function () {
  const headers = { 'User-Id': USER_ID, Accept: 'application/json' };
  const res = http.get(`${BASE}/api/forums.php`, { headers });
  check(res, { 'forums 200': (r) => r.status === 200 });
  sleep(2);
}
