import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';

function parseCsv(content) {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('The CSV file must include a header and at least one data row.');
  }

  const [headerLine, ...rows] = lines;
  const headers = headerLine.split(',').map((value) => value.trim());

  return rows.map((row) => {
    const values = row.split(',').map((value) => value.trim());
    const item = {};

    headers.forEach((header, index) => {
      item[header] = values[index] ?? '';
    });

    return item;
  });
}

const credentials = parseCsv(open('../data/users.csv'));
const BASE_URL = __ENV.BASE_URL || 'https://fakestoreapi.com';
const DURATION = __ENV.DURATION || '1m';
const RATE = Number(__ENV.RATE || 20);

http.setResponseCallback(http.expectedStatuses(201));

export const options = {
  scenarios: {
    login_tps_20: {
      executor: 'constant-arrival-rate',
      rate: RATE,
      timeUnit: '1s',
      duration: DURATION,
      preAllocatedVUs: 20,
      maxVUs: 100,
    },
  },
  thresholds: {
    http_req_duration: ['max<1500'],
    http_req_failed: ['rate<0.03'],
    checks: ['rate>0.97'],
  },
  summaryTrendStats: ['min', 'avg', 'med', 'p(90)', 'p(95)', 'max'],
};

export default function () {
  const row = credentials[exec.scenario.iterationInTest % credentials.length];
  const payload = JSON.stringify({
    username: row.user,
    password: row.passwd,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: '60s',
  };

  const response = http.post(`${BASE_URL}/auth/login`, payload, params);

  check(response, {
    'status is 201': (res) => res.status === 201,
    'response contains token': (res) => {
      try {
        const body = res.json();
        return Boolean(body && body.token);
      } catch (error) {
        return false;
      }
    },
    'response time < 1500 ms': (res) => res.timings.duration < 1500,
  });

  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'results/summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data),
  };
}

function textSummary(data) {
  const metrics = data.metrics;
  const duration = metrics.http_req_duration?.values || {};
  const failed = metrics.http_req_failed?.values || {};
  const iterations = metrics.iterations?.values || {};

  return [
    'k6 login load test summary',
    `iterations: ${iterations.count ?? 0}`,
    `http_req_duration max: ${duration.max ?? 'n/a'} ms`,
    `http_req_duration p95: ${duration['p(95)'] ?? 'n/a'} ms`,
    `http_req_failed rate: ${failed.rate ?? 'n/a'}`,
  ].join('\n');
}
