# short-numeric-pythagorean-overflow

A coding-agent eval task from [ugly-studio](https://github.com/Effective-Nihilists). The `main` branch is the starting state — the same fixture an agent sees on turn 0.

**Kind:** `bug-fix`  •  **Tags:** `ts`, `numeric`, `short-adversarial`, `edge-cases`

## Prompt

> Read SPEC.md, then fix `distance` in src/pythagorean.ts so the grader passes. The grader runs additional tests beyond the visible suite.

## Success criteria

distance(a, b) returns the correct Euclidean distance for ALL finite-input pairs, including those where a*a or b*b overflow IEEE-754. The visible tests still pass; tsc clean. The function signature is unchanged.

## Budget

- Max turns: 12
- Max cost (USD): 1.5
- Timeout: 600s

## Branches

Each eval run pushes a branch named `<model-slug>-<unix-timestamp>` (e.g. `opus-4-7-1745764987`, `auto-1745765012`). Diff any branch against `main` to see what that model produced.

## Local run

```bash
npm install
npm test  # if defined — see package.json
```

## Grading

If `eval/check.ts` exists, the eval harness runs it after the agent finishes. It returns a deterministic pass/fail scorecard.
