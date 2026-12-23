// k6 Controlled Large-Payload Check (blueprints.php ~11.1 MB unfiltered baseline)
// Usage: k6 run -e API_BASE_URL=http://localhost/blueprint large_payload.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = (__ENV.API_BASE_URL || 'http://localhost/blueprint').replace(/\/+$/, '');

export const options = {
  vus: 1,
  iterations: 3,
  thresholds: {
    http_req_failed: ['rate==0'],
    http_req_duration: ['p(95)<5000'],
  },
};

export default function () {
  const res = http.get(`${BASE}/api/blueprints.php`, {
    headers: { Accept: 'application/json' },
    timeout: '30s',
  });
  check(res, {
    'status 200': (r) => r.status === 200,
    'valid json': (r) => {
      try {
        const parsed = JSON.parse(r.body);
        return parsed.status === 'success' && Array.isArray(parsed.data);
      } catch {
        return false;
      }
    },
  });
  sleep(1);
}
