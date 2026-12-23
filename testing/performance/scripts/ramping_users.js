// k6 Controlled Gradual Ramp-Up Test (Staging Recommended)
// Starts low (2 VUs) and steps up gently — NOT an extreme stress test.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint -e MAX_VUS=15 ramping_users.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const USER_ID = __ENV.TEST_USER_ID || '10';
const MAX_VUS = Math.min(Number(__ENV.MAX_VUS || 15), 50); // Safety cap

export const options = {
  stages: [
    { duration: '20s', target: Math.max(2, Math.round(MAX_VUS * 0.2)) },
    { duration: '30s', target: Math.max(5, Math.round(MAX_VUS * 0.6)) },
    { duration: '30s', target: MAX_VUS },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.02', abortOnFail: true }],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  const headers = { 'User-Id': USER_ID, Accept: 'application/json' };
  const batch = http.batch([
    ['GET', `${BASE}/api/forums.php`, null, { headers }],
    ['GET', `${BASE}/api/profile.php?user_id=${USER_ID}`, null, { headers }],
    ['GET', `${BASE}/api/syllabus_upload.php?user_id=${USER_ID}`, null, { headers }],
    ['GET', `${BASE}/api/past_papers.php?user_id=${USER_ID}`, null, { headers }],
  ]);

  for (const res of batch) {
    check(res, { 'status 200': (r) => r.status === 200 });
  }
  sleep(1.5);
}
