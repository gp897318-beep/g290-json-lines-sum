// v-f: v-e (byte-scan + two-limb sum) + V8 flag combo from makefun-speed:
// in a cold single-shot process, skipping TurboFan/incremental marking wins.
import { setFlagsFromString } from 'node:v8';
setFlagsFromString('--no-incremental-marking --no-opt --no-lazy --max-semi-space-size=64');
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const names = readdirSync(IN);
let inName = '';
for (const n of names) if (n.endsWith('.in')) { inName = n; break; }
const buf = readFileSync(IN + '/' + inName);
const n = buf.length;
const TWO32 = 4294967296;
let lo = 0;
let hi = 0;
let cnt = 0;
let i = 0;
let inStr = false;
while (i < n) {
  const c = buf[i];
  if (inStr) {
    if (c === 92) i += 2;
    else { if (c === 34) inStr = false; i++; }
  } else if (c === 34) {
    if (buf[i + 1] === 97 && buf[i + 2] === 109 && buf[i + 3] === 111 && buf[i + 4] === 117 && buf[i + 5] === 110 && buf[i + 6] === 116 && buf[i + 7] === 34) {
      let j = i + 8;
      while (buf[j] === 32) j++;
      if (buf[j] === 58) {
        j++;
        while (buf[j] === 32) j++;
        const v = buf[j];
        if (v === 34) { inStr = true; i = j + 1; continue; }
        if (v === 45 || (v >= 48 && v <= 57)) {
          let k = j;
          let neg = false;
          if (buf[k] === 45) { neg = true; k++; }
          let val = 0;
          while (buf[k] >= 48 && buf[k] <= 57) { val = val * 10 + (buf[k] - 48); k++; }
          const t = buf[k];
          if (t !== 46 && t !== 101 && t !== 69) {
            if (neg) val = -val;
            const vLo = val % TWO32;
            const vHi = (val - vLo) / TWO32;
            lo += vLo;
            if (lo >= TWO32) { lo -= TWO32; hi += 1; }
            else if (lo < 0) { lo += TWO32; hi -= 1; }
            hi += vHi;
            cnt++;
          }
          i = k;
          continue;
        }
        i = j + 1;
        continue;
      }
      inStr = true;
      i++;
    } else {
      inStr = true;
      i++;
    }
  } else {
    i++;
  }
}
const sum = BigInt(hi) * 4294967296n + BigInt(lo);
writeFileSync(OUT + '/' + inName.slice(0, -3) + '.out', sum.toString() + ' ' + cnt + '\n');
