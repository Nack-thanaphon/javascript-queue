// k6-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    // Ramp up to 1000 users over 10 seconds
    { duration: '10s', target: 1000 }, 
    // Stay at 1000 users for 30 seconds
    { duration: '30s', target: 1000 }, 
  ],
  thresholds: {
    // We expect some requests to fail (as we are simulating failed jobs), 
    // so we set a higher failure rate threshold.
    http_req_failed: ['rate<0.5'], 
  },
};

export default function () {
  const url = 'http://localhost:3000/add-job';
  
  // Randomly decide if the job should succeed or fail (50/50 chance)
  const shouldSucceed = Math.random() < 0.5;

  const payload = JSON.stringify({
    userId: `user_${__VU}_${__ITER}`,
    shouldSucceed: shouldSucceed
  });
  
  const headers = { 'Content-Type': 'application/json' };

  const res = http.post(url, payload, { headers });

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(0.1); 
}
