# JSON Lines Sum Sprint — Fastest Node 22 Program

Entry for the make.fun bounty **"JSON Lines Sum Sprint: Fastest Node 22 Program Wins"**
(`u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3`).

The program reads JSON Lines from `$MAKEFUN_INPUT_DIR/<id>.in` (or `/input/<id>.in`)
and writes `<sum> <count>` to the matching `.out` file: the exact sum and the
count of lines whose `amount` field is a plain integer.

## How it works

- Single-pass byte scan over the whole `Buffer` — no `split`, no `JSON.parse`
  per line. String state is tracked escape-aware (`\` skips the next byte),
  so `"amount": 5` text inside strings, escaped quotes (`"x\"amount"`), keys
  like `"a\": 1, \"amount"`, and look-alike keys (`amounts`, `Amount`,
  `" amount"`, `amoint`, …) are never mistaken for the field.
- The `amount` key is matched on its plain 8 bytes `"amount"` followed by
  optional spaces and `:`; its value is parsed digit-by-digit. Fractions,
  exponents, strings (`"5"`), `true`/`false`/`null` do not count.
- Exact sum without per-amount `BigInt`: each amount (|v| ≤ 2^53−1) is parsed
  exactly as a Number and accumulated into two 32-bit limbs
  (`sum = hi·2^32 + lo`); a single `BigInt` conversion runs at the end.
  Sums far beyond 2^53 (public p2 is past 10^19) stay exact.
- V8 flags for a cold single-shot process:
  `--no-incremental-marking --no-opt --no-lazy --max-semi-space-size=64`.

## Results (local, Node v24.22.1, `taskset -c 0`, full process, net of null entry)

- `grade-local` (official kit, `--driver process`): **4/4 cases, score 100**.
- p2-large (2.1 MB, 32k lines): median net **~102 ms** (13 interleaved reps),
  vs ~314 ms for the `JSON.parse`-per-line baseline — about 3x faster.
- Differential fuzzing (60 random tricky files + one ~2.9 MB / 32k-line file,
  all RULES traps): **0 failures** vs a `JSON.parse` oracle.

## Files

- `main.ts` — the entry (Node 22 stdlib only)
- `LICENSE` — MIT
