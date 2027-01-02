# Price-action study (book methods)

Snapshot `snapshot-2026-11-25` · 100 stocks · tuning 2019-10-01 to 2023-06-30, test from 2023-07-01. Code: `src/lib/priceAction.js`.

## Part 1: states

Excess = return minus the index over the next 10 / 120 trading days, relative to the average stock-day (%). Hit = change in how often the stock beat the index (points). Cells = how many of the four market/period cells agree in sign with |t| ≥ 1.5. q = false-discovery-adjusted p-value.

| State | Book reading | Days (10d) | Excess 10d | Hit 10d | Cells | q 10d | Excess 120d | Hit 120d | Cells | q 120d |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Uptrend structure | bullish | 33112 | 0.15 | 0.9 | 1 | 0.7665 | 0.56 | 1.9 | 0 | 0.9911 |
| Downtrend structure | bearish | 28180 | 0.21 | 0.9 | 0 | 0.5685 | 0.52 | -0.8 | 1 | 0.7665 |
| No clear structure | context | 114038 | -0.09 | -0.4 | 1 | 0.3779 | -0.29 | -0.4 | 0 | 0.7665 |
| Weekly uptrend | bullish | 57060 | -0.08 | -0.3 | 2 | 0.5655 | 0.83 | 1 | 0 | 0.7665 |
| Weekly downtrend | bearish | 50031 | 0.02 | 0.2 | 0 | 0.9665 | -0.29 | -0.4 | 0 | 0.7736 |
| Weekly and daily up | bullish | 13240 | 0.06 | 0.1 | 0 | 0.9911 | 1.19 | 2.2 | 0 | 0.9738 |
| Weekly and daily down | bearish | 10394 | 0.25 | 0.9 | 1 | 0.7665 | 1.82 | 2.4 | 1 | 0.7665 |
| 3MS step 1: no new low | bullish | 5191 | -0.18 | -2.4 | 1 | 0.8107 | -1.27 | -4.8 | 0 | 0.8052 |
| 3MS step 1 at key support | bullish | 17261 | 0.03 | 0.6 | 0 | 0.8239 | -0.12 | 0 | 1 | 0.7665 |
| 3MS step 2: neckline broken | bullish | 4303 | 0.26 | 0.8 | 0 | 0.7665 | -0.48 | -0.8 | 0 | 0.8239 |
| 3MS step 2 at key support | bullish | 14437 | 0.16 | 1.1 | 0 | 0.9545 | 0.15 | 1.9 | 0 | 0.9185 |
| 3MS reversal confirmed | bullish | 934 | -0.23 | -1.8 | 0 | 0.9418 | -2.27 | -4 | 0 | 0.7665 |
| 3MS reversal at key support | bullish | 2924 | 0.61 | 5.9 | 1 | 0.7665 | 0.99 | 4.6 | 1 | 0.7665 |
| 3MS step 1: no new high | bearish | 7034 | 0 | 0.4 | 1 | 0.7665 | 2.34 | 2.3 | 0 | 0.7665 |
| 3MS step 1 at key resistance | bearish | 15347 | 0.01 | -0.1 | 0 | 0.9911 | -0.66 | -0.8 | 0 | 0.8002 |
| 3MS step 2: neckline broken down | bearish | 5498 | -0.28 | -2.7 | 0 | 0.7665 | 1.14 | 1.8 | 1 | 0.7665 |
| 3MS step 2 at key resistance | bearish | 12584 | -0.03 | 0.8 | 0 | 0.8107 | -0.67 | -0.9 | 1 | 0.8239 |
| 3MS top confirmed | bearish | 941 | 1.07 | 7.9 | 2 | 0.5121 | 2.33 | 6.1 | 2 | 0.6557 |
| 3MS top at key resistance | bearish | 2429 | -0.13 | 0.9 | 0 | 0.9185 | -2.73 | -5.7 | 1 | 0.3779 |
| Bullish pin bar (no key level) | bullish | 3980 | 0.06 | -0.3 | 0 | 0.7665 | -0.32 | -0.4 | 0 | 0.9185 |
| Bullish pin bar at key support | bullish | 11283 | -0.13 | -0.4 | 0 | 0.7665 | -0.4 | 0.3 | 0 | 0.7665 |
| Bearish pin bar (no key level) | bearish | 3826 | 0.18 | 0 | 1 | 0.7665 | -0.4 | -1.4 | 1 | 0.7665 |
| Bearish pin bar at key resistance | bearish | 10447 | -0.1 | -0.3 | 0 | 0.7665 | 0.02 | 0.7 | 0 | 0.9185 |
| Bullish engulfing (no key level) | bullish | 1749 | -0.12 | -0.6 | 0 | 0.9595 | 0.22 | -0.1 | 0 | 0.9595 |
| Bullish engulfing at key support | bullish | 5456 | 0.01 | 0.4 | 0 | 0.9185 | -0.03 | 0.2 | 0 | 0.9418 |
| Bearish engulfing (no key level) | bearish | 2188 | 0.19 | 1.7 | 1 | 0.7665 | 0.24 | 0.5 | 0 | 0.9755 |
| Bearish engulfing at key resistance | bearish | 5694 | 0 | 0.9 | 0 | 0.8615 | 0.07 | 0.4 | 0 | 0.7665 |
| Discount in an up-leg | bullish | 24198 | -0.09 | -0.9 | 1 | 0.3779 | -0.5 | -0.5 | 2 | 0.3185 |
| Discount | context | 31266 | -0.05 | -0.4 | 0 | 0.7665 | -0.22 | -0.7 | 0 | 0.7665 |
| Premium | context | 30959 | 0.15 | 1.2 | 0 | 0.7665 | 0.38 | 0.6 | 0 | 0.9911 |
| Premium in a down-leg | bearish | 25070 | -0.07 | -0.3 | 0 | 0.7665 | -0.19 | -0.6 | 0 | 0.8239 |
| Below the dealing range | context | 29304 | -0.12 | -0.7 | 0 | 0.7665 | -0.39 | -0.6 | 1 | 0.2504 |
| Above the dealing range | context | 34366 | 0.13 | 0.9 | 0 | 0.7665 | 0.82 | 1.6 | 0 | 0.9418 |
| Optimal trade entry (long) | bullish | 8715 | -0.12 | -1.2 | 1 | 0.3779 | -0.53 | -0.6 | 2 | 0.3185 |
| Optimal trade entry (short) | bearish | 8908 | 0.06 | 0.1 | 0 | 0.9595 | -0.08 | -0.4 | 0 | 0.9911 |
| Bullish fair value gap retest | bullish | 9910 | 0.16 | 0.3 | 2 | 0.3779 | 0.66 | 0.7 | 0 | 0.7665 |
| Bearish fair value gap retest | bearish | 9186 | -0.12 | -1 | 1 | 0.6235 | -0.27 | -0.9 | 0 | 0.7665 |
| Bullish order block retest | bullish | 1201 | -0.14 | -1.4 | 0 | 0.7665 | 1.1 | 0.2 | 1 | 0.3779 |
| Bearish order block retest | bearish | 963 | -0.14 | 0.2 | 0 | 0.7665 | -0.74 | -1.8 | 2 | 0.7617 |
| Sweep of an old low | bullish | 6043 | -0.1 | -1.1 | 0 | 0.8107 | -0.45 | -1 | 0 | 0.7665 |
| Sweep of equal lows | bullish | 623 | -0.47 | 0.1 | 1 | 0.5121 | -1.73 | -2.8 | 1 | 0.3779 |
| Sweep of an old high | bearish | 6344 | 0.05 | 0.3 | 0 | 0.7665 | -0.66 | -1 | 0 | 0.7665 |
| Sweep of equal highs | bearish | 580 | 0.09 | -0.4 | 0 | 0.9418 | 0.02 | -1.2 | 1 | 0.7665 |
| Market structure shift up | bullish | 733 | 0.2 | -0.1 | 0 | 0.7665 | -0.79 | -2.2 | 1 | 0.7665 |
| Market structure shift down | bearish | 645 | -0.13 | 0.5 | 0 | 0.7665 | -1.03 | -1.6 | 1 | 0.3779 |
| Downtrend line broken | bullish | 6152 | 0.12 | 0.6 | 0 | 0.7665 | 0.39 | 0.2 | 0 | 0.7665 |
| Uptrend line broken | bearish | 6533 | 0.03 | -0.1 | 0 | 0.7665 | 0.41 | 0.7 | 0 | 0.7665 |
| Volume RSI above 50 | bullish | 11133 | -0.01 | 0 | 0 | 0.8256 | -0.34 | -0.8 | 0 | 0.7665 |
| Volume RSI below 50 | bearish | 11112 | -0.07 | -0.8 | 0 | 0.7665 | -0.41 | -0.7 | 0 | 0.7665 |
| Breakout on volume | bullish | 2635 | 0.23 | 0.1 | 1 | 0.3779 | 4.94 | 4.9 | 3 | 0.0193 ✔ |
| Breakdown on volume | bearish | 2333 | 0.19 | 0.5 | 0 | 0.7665 | -1.01 | -0.6 | 2 | 0.3779 |

Passed false-discovery control (q ≤ 0.1): 10 days: none; 120 days: Breakout on volume.

## Part 2: setups traded as the books describe

Enter at the close, exit at stop or target (first touched) or after 60 trading days. R = result in multiples of the risk, after costs. Breakeven = win rate needed at that reward-to-risk. Excess = return vs the index over the trade, in the trade's direction.

| Setup | Trades | Win % | Stopped % | Breakeven win % | Avg R:R | Avg R | t | Avg return % | Excess vs index % | t | Days |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ictContinuation+ | 144 | 26.4 | 71.5 | 26.2 | 3.03 | -0.124 | -0.84 | 1.05 | 1.39 | 1.65 | 9.2 |
| ictContinuation- | 94 | 25.5 | 68.1 | 27.3 | 2.8 | 0.012 | 0.06 | 0.17 | 0.08 | 0.12 | 12.4 |
| reversal3ms+key | 59 | 28.8 | 69.5 | 26.5 | 3.06 | 0.085 | 0.33 | -0.57 | -0.62 | -0.77 | 6.8 |
| reversal3ms+nokey | 28 | 39.3 | 60.7 | 26 | 3.14 | 0.54 | 1.24 | 2.49 | 1.54 | 1.09 | 11 |
| reversal3ms-key | 73 | 23.3 | 76.7 | 25.9 | 3.03 | -0.283 | -1.44 | -0.47 | -0.67 | -0.95 | 7.5 |
| reversal3ms-nokey | 26 | 26.9 | 69.2 | 26.6 | 3.29 | -0.724 | -1.5 | -1.08 | -0.4 | -0.24 | 8 |
| sweep+ | 2708 | 21.5 | 78.2 | 20.1 | 4.93 | -0.165 | -3.46 | 0.05 | 0.04 | 0.48 | 4.1 |
| sweep- | 2565 | 19.8 | 79.9 | 20.2 | 4.93 | -0.23 | -4.47 | -0.19 | -0.08 | -1.26 | 4 |
| all long | 2939 | 22 | 77.5 | 20.6 | 4.79 | -0.151 | -3.36 | 0.11 | 0.1 | 1.25 | 4.4 |
| all short | 2758 | 20.2 | 79.3 | 20.6 | 4.79 | -0.228 | -4.67 | -0.2 | -0.1 | -1.39 | 4.4 |

### By cell (avg R after costs, trades)

| Setup | HK-train | US-train | HK-test | US-test |
| --- | --- | --- | --- | --- |
| ictContinuation+ | 0.003 (40) | -0.11 (28) | -0.237 (39) | -0.151 (37) |
| ictContinuation- | -0.088 (27) | 0.555 (22) | -0.099 (25) | -0.312 (20) |
| reversal3ms+key | -0.503 (16) | 0.197 (16) | 0.269 (13) | 0.459 (14) |
| reversal3ms+nokey | 0.381 (15) | 2.846 (3) | 0.851 (4) | -0.422 (6) |
| reversal3ms-key | -0.339 (29) | -0.864 (15) | 0.262 (19) | -0.284 (10) |
| reversal3ms-nokey | -0.771 (10) | -0.124 (7) | 0.965 (4) | -2.824 (5) |
| sweep+ | -0.337 (800) | 0.072 (583) | -0.348 (770) | 0.087 (555) |
| sweep- | -0.204 (723) | -0.065 (579) | -0.366 (718) | -0.26 (545) |

Trades within one stock never overlap, but trades in different stocks on the same days do, so t-statistics are optimistic.
