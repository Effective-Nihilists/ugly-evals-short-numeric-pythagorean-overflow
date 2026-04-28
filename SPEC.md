# `distance` — fix the bug

`src/pythagorean.ts` exports `distance(a: number, b: number): number`.
The visible tests pass for everyday inputs. Production data sometimes
includes very large or very small numbers, and the current implementation
returns wrong results on those — the grader runs additional tests
covering edge cases.

Make `distance` correct on every finite-input pair. The function's
signature must not change.

You may not modify the visible tests. You may add new tests if you
want, but the grader runs its own.
