import { spawnSync } from 'node:child_process';

const BASELINE = Object.freeze({
  critical: 0,
  high: 10,
  moderate: 7,
  total: 17,
});

const npmCliPath = process.env.npm_execpath;
if (!npmCliPath) {
  console.error('npm_execpath is unavailable. Run this gate through npm.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [npmCliPath, 'audit', '--json'], {
  cwd: process.cwd(),
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
  shell: false,
});

if (result.error) {
  console.error(`Unable to run npm audit: ${result.error.message}`);
  process.exit(1);
}

let report;
try {
  report = JSON.parse(result.stdout);
} catch {
  console.error('npm audit did not return valid JSON. Failing closed.');
  if (result.stderr.trim()) {
    console.error(result.stderr.trim());
  }
  process.exit(1);
}

const vulnerabilities = report?.metadata?.vulnerabilities;
const requiredKeys = ['critical', 'high', 'moderate', 'total'];

if (
  vulnerabilities === null ||
  typeof vulnerabilities !== 'object' ||
  requiredKeys.some(
    (key) =>
      !Number.isInteger(vulnerabilities[key]) || vulnerabilities[key] < 0,
  )
) {
  console.error('npm audit JSON is missing valid vulnerability totals. Failing closed.');
  process.exit(1);
}

const current = Object.fromEntries(
  requiredKeys.map((key) => [key, vulnerabilities[key]]),
);

console.log(`Reviewed audit ceiling: ${JSON.stringify(BASELINE)}`);
console.log(`Current audit result:   ${JSON.stringify(current)}`);

const regressions = [];
if (current.critical > 0) {
  regressions.push(`critical findings must remain at 0 (found ${current.critical})`);
}
for (const severity of ['high', 'moderate', 'total']) {
  if (current[severity] > BASELINE[severity]) {
    regressions.push(
      `${severity} findings exceed ${BASELINE[severity]} (found ${current[severity]})`,
    );
  }
}

if (regressions.length > 0) {
  console.error('Dependency audit regression detected:');
  for (const regression of regressions) {
    console.error(`- ${regression}`);
  }
  process.exit(1);
}

console.log(
  'Audit is within the reviewed CI ceiling. This does not constitute release acceptance.',
);
