// k6 Controlled Baseline API Performance Test (1 -> 5 simulated VUs)
// Distinguishes simulated virtual users (VUs) from registered DB users.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint -e TEST_USER_ID=10 baseline_api.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const USER_ID = __ENV.TEST_USER_ID || '10';

export const options = {
  stages: [
    { duration: '15s', target: 1 },
    { duration: '20s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{endpoint:forums}': ['p(95)<500'],
    'http_req_duration{endpoint:profile}': ['p(95)<300'],
    'http_req_duration{endpoint:saved}': ['p(95)<400'],
  },
};

export default function () {
  const headers = { 'User-Id': USER_ID, Accept: 'application/json' };

  const forums = http.get(`${BASE}/api/forums.php`, { headers, tags: { endpoint: 'forums' } });
  check(forums, { 'forums 200': (r) => r.status === 200, 'forums json': (r) => r.headers['Content-Type']?.includes('json') });

  const profile = http.get(`${BASE}/api/profile.php?user_id=${USER_ID}`, { headers, tags: { endpoint: 'profile' } });
  check(profile, { 'profile 200': (r) => r.status === 200 });

  const saved = http.get(`${BASE}/api/saved.php`, { headers, tags: { endpoint: 'saved' } });
  check(saved, { 'saved 200': (r) => r.status === 200 });

  const scans = http.get(`${BASE}/api/scan.php?user_id=${USER_ID}`, { headers, tags: { endpoint: 'scan' } });
  check(scans, { 'scan 200': (r) => r.status === 200 });

  sleep(1);
}
