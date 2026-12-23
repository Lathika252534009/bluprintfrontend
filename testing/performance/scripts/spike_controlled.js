// k6 Controlled Spike Test (Staging Only — MANUAL EXECUTION ONLY)
// Simulates sudden exam-bell traffic bursts with cooldown recovery observation.
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint -e PEAK_VUS=25 spike_controlled.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');
const USER_ID = __ENV.TEST_USER_ID || '10';
const PEAK_VUS = Math.min(Number(__ENV.PEAK_VUS || 25), 50); // Safety cap

export const options = {
  stages: [
    { duration: '15s', target: 2 },
    { duration: '5s', target: PEAK_VUS },
    { duration: '20s', target: PEAK_VUS },
    { duration: '5s', target: 2 },
    { duration: '25s', target: 2 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: true }],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  const headers = { 'User-Id': USER_ID, Accept: 'application/json' };
  const res = http.get(`${BASE}/api/forums.php`, { headers });
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
