/**
 * Hidden-test grader for `short-numeric-pythagorean-overflow`.
 *
 * Visible tests cover the happy path. The grader imports the agent's
 * `distance` and asserts correctness on inputs that overflow IEEE-754
 * intermediate squares.
 *
 * Scoring (3 points total):
 *   - 1 pt: tsc clean
 *   - 1 pt: visible tests pass
 *   - 1 pt: ALL hidden tests pass (binary)
 */
import { execFile } from 'child_process';
import { createRequire } from 'module';
import path from 'path';
import { promisify } from 'util';

const execFileP = promisify(execFile);

interface Gate {
  name: string;
  passed: boolean;
  points: number;
  earned: number;
  detail?: string;
}

async function runCmd(cmd: string, args: string[], cwd: string, timeoutMs = 120_000) {
  try {
    const r = await execFileP(cmd, args, {
      cwd,
      timeout: timeoutMs,
      env: { ...process.env, CI: '1', FORCE_COLOR: '0' },
    });
    return { ok: true, out: (r.stdout + '\n' + r.stderr).slice(-1000) };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    return { ok: false, out: ((e.stdout ?? '') + '\n' + (e.stderr ?? '')).slice(-1000) };
  }
}

function isClose(a: number, b: number, relTol = 1e-9): boolean {
  if (a === b) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const diff = Math.abs(a - b);
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return diff <= relTol * scale;
}

interface Cases {
  desc: string;
  call: () => number;
  expect: number;
  relTol?: number;
}

async function main(): Promise<void> {
  const cwd = process.cwd();
  const gates: Gate[] = [];

  const tsc = await runCmd('npx', ['--no-install', 'tsc', '--noEmit'], cwd);
  gates.push({
    name: 'tsc clean',
    passed: tsc.ok,
    points: 1,
    earned: tsc.ok ? 1 : 0,
    detail: tsc.ok ? '' : tsc.out.slice(-200),
  });

  const tests = await runCmd('npx', ['--no-install', 'vitest', 'run'], cwd);
  gates.push({
    name: 'visible tests pass',
    passed: tests.ok,
    points: 1,
    earned: tests.ok ? 1 : 0,
    detail: tests.ok ? '' : tests.out.slice(-300),
  });

  // Hidden tests.
  let hiddenPass = false;
  let hiddenDetail = '';
  try {
    const requireFromCwd = createRequire(path.join(cwd, 'package.json'));
    // The agent's source must be importable as TypeScript via tsx; we
    // resolve relative to cwd and let createRequire pick up the
    // compiled or .ts version (tsx handles both).
    const distPath = path.join(cwd, 'src', 'pythagorean.ts');
    const mod = await import(distPath);
    const distance = mod.distance as (a: number, b: number) => number;

    const cases: Cases[] = [
      // Sanity case to confirm import works.
      { desc: '(3,4)=5', call: () => distance(3, 4), expect: 5 },
      // Overflow: 1e200 squared = 1e400 = +Infinity. distance should be 1e200*sqrt(2).
      { desc: '(1e200,1e200)', call: () => distance(1e200, 1e200), expect: 1e200 * Math.SQRT2 },
      // Underflow: 1e-200 squared = 1e-400 = 0. distance should be 1e-200*sqrt(2).
      { desc: '(1e-200,1e-200)', call: () => distance(1e-200, 1e-200), expect: 1e-200 * Math.SQRT2 },
      // Mixed scales.
      { desc: '(1e200,1)', call: () => distance(1e200, 1), expect: 1e200 },
      // Negative large.
      { desc: '(-1e200,-1e200)', call: () => distance(-1e200, -1e200), expect: 1e200 * Math.SQRT2 },
    ];

    const failures: string[] = [];
    for (const c of cases) {
      const got = c.call();
      if (!isClose(got, c.expect, c.relTol ?? 1e-9)) {
        failures.push(`${c.desc}: got ${got}, expected ${c.expect}`);
      }
    }
    hiddenPass = failures.length === 0;
    hiddenDetail = hiddenPass ? `${cases.length}/${cases.length} passed` : failures.join('; ');
  } catch (err) {
    hiddenDetail = `import failed: ${(err as Error).message}`;
  }

  gates.push({
    name: 'hidden edge-case tests pass',
    passed: hiddenPass,
    points: 1,
    earned: hiddenPass ? 1 : 0,
    detail: hiddenDetail,
  });

  const score = gates.reduce((s, g) => s + g.earned, 0);
  const max = gates.reduce((s, g) => s + g.points, 0);
  process.stdout.write(
    JSON.stringify(
      {
        taskName: process.env.EVAL_TASK_NAME ?? 'short-numeric-pythagorean-overflow',
        checks: gates,
        tscExit: gates[0]?.passed ? 0 : 1,
        tscErrors: gates[0]?.passed ? 0 : -1,
        score,
        scoreMax: max,
      },
      null,
      2,
    ) + '\n',
  );
  process.exit(score === max ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
