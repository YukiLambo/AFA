// Knowledge base: what A.F.A.'s own research found (research/ folder, re-runnable).
// Numbers are read from the constants the app itself uses, so the knowledge base never drifts from the studies.
// When a study is re-run, research/update_app_constants.mjs rewrites those constants and these entries follow.
import { STUDY3, CROSS_SECTION, FORECAST_TEST, FDR_PASS, PLAN_CALIB, PATTERNS } from '../horizonModel.js';

const f2 = (x) => (Number.isFinite(x) ? x.toFixed(3).replace(/0+$/, '').replace(/\.$/, '') : '—');
const sgn = (x) => (x > 0 ? `+${x}` : `${x}`);
const STATE_NAMES = {
  belowSma200: 'price below its 200-day average', new20Low: 'a new 20-day low', new55Low: 'a new 55-day low',
  rsiReclaim30: 'RSI climbing back above 30'
};
const stateName = (k) => STATE_NAMES[k] || (PATTERNS[k] ? PATTERNS[k][0] : k);

const cs = CROSS_SECTION, ft = FORECAST_TEST, s3 = STUDY3;

export const EVIDENCE_ENTRIES = [
  {
    id: 'evidence-summary', category: 'evidence', title: 'What A.F.A.\'s research found: the short version',
    tags: ['research', 'study', 'evidence', 'backtest', 'accuracy', 'accurate', 'prediction accuracy', 'track record', 'win rate', 'does it work', 'how accurate', 'reliable', 'edge', 'proof'],
    summary: 'On 60 Hong Kong and 40 US large caps (2018–2026), measured against the index: technical indicators and patterns have very little edge, no price projection beats "no change", volatility is forecastable, and only relative strength ranks Hong Kong stocks usefully over 6 months.',
    detail: [
      `Outlook composite, walk-forward from ${s3.walkForward.from}: rank correlation (IC) with the next 2 weeks ${f2(s3.walkForward.short.icHK)} (HK) and ${f2(s3.walkForward.short.icUS)} (US); next 6 months ${f2(s3.walkForward.long.icHK)} and ${f2(s3.walkForward.long.icUS)}. An IC near 0 means almost no predictive power.`,
      `Relative strength, HK, 6-month hold: top 20% beat the bottom 20% by ${cs.strength.HK.spread} points versus the index (t = ${cs.strength.HK.t}). In the US it did not work (${cs.strength.US.spread} points).`,
      `Price projection, ${ft.hold} days ahead: Theil\'s U ${ft.HK.theilU} (HK) and ${ft.US.theilU} (US), so slightly worse than assuming no change; direction right about ${ft.HK.hitRate}% of the time.`,
      'GARCH volatility forecasts beat the flat one-year figure in both markets.',
      'Trade-plan odds were too optimistic before correction; the app now calibrates them against what happened to past plans.',
      'Caveats: the sample is today\'s large caps (survivorship bias flatters momentum), so the app shrinks every effect by 25%.',
      'Takeaway for users: use the tools to understand risk and value, not to expect short-term price calls.'
    ],
    inApp: 'Stock Analysis > Evidence notes',
    code: 'research/README.md, research/results/'
  },
  {
    id: 'evidence-indicators', category: 'evidence', title: 'Evidence: technical indicators and patterns',
    tags: ['indicator evidence', 'pattern evidence', 'false discovery', 'fdr', 'benjamini hochberg', 'which indicators work', 'rsi works', 'macd works'],
    summary: `About 100 indicator states and patterns were tested against the index. After false-discovery control (q = ${FDR_PASS.q}), only ${FDR_PASS.short.length} passed at 2 weeks and ${FDR_PASS.long.length} at 6 months, and most of those are warning signs rather than buy signals.`,
    detail: [
      `Passed at 2 weeks: ${FDR_PASS.short.map(stateName).join(', ') || 'none'}.`,
      `Passed at 6 months: ${FDR_PASS.long.map(stateName).join(', ') || 'none'}.`,
      'Textbook mean-reversion readings (RSI below 30, price below the lower Bollinger Band) did not reliably bounce versus the index; overbought, strong stocks tended to keep doing slightly better over 6 months.',
      'The app shows a direction only when a state passed this control and the market/period cells agree; everything else reads "no reliable edge".'
    ],
    inApp: 'Stock Analysis > Indicator table and Patterns',
    code: 'src/lib/horizonModel.js (EVIDENCE, FDR_PASS), research/study3.mjs'
  },
  {
    id: 'evidence-outlook', category: 'evidence', title: 'Evidence: the 2-week and 6-month outlook model',
    tags: ['outlook evidence', 'composite', 'information coefficient', 'ic', 'walk-forward', 'out of sample', 'quintile'],
    summary: `The outlook composite was tuned on ${s3.period.split(',')[0].replace('tuned ', '')} and tested later. Out of sample its rank correlation with the next 10 days was ${f2(s3.short.icTestHK)} (HK) and ${f2(s3.short.icTestUS)} (US); for 120 days ${f2(s3.long.icTestHK)} and ${f2(s3.long.icTestUS)}. Walk-forward refits show much weaker numbers.`,
    detail: [
      `Universe: ${s3.universe}; ${s3.period}; snapshot ${s3.snapshot}.`,
      `Walk-forward (refit every 6 months from ${s3.walkForward.from}): 10-day IC ${f2(s3.walkForward.short.icHK)} HK, ${f2(s3.walkForward.short.icUS)} US; 120-day IC ${f2(s3.walkForward.long.icHK)} HK, ${f2(s3.walkForward.long.icUS)} US.`,
      `Ranking stocks each month by the outlook did not work: top-minus-bottom 20% over 6 months was ${cs.outlookLong.HK.spread} points (HK) and ${cs.outlookLong.US.spread} (US).`,
      'Over 6 months, stocks the composite rated weakest actually did best, so the app follows the measured direction instead of the intended one.'
    ],
    inApp: 'Stock Analysis > Outlook',
    code: 'src/lib/horizonModel.js (STUDY3, CROSS_SECTION), research/walkforward.mjs, research/crosssection.mjs'
  },
  {
    id: 'evidence-ranking', category: 'evidence', title: 'Evidence: ranking stocks (relative strength, momentum, timing)',
    tags: ['cross-section', 'ranking evidence', 'momentum evidence', 'relative strength evidence', 'timing evidence', 'factor'],
    summary: `Each month the stocks of one market were ranked by a score and the top 20% compared with the bottom 20%. Over 6 months only relative strength in Hong Kong stood out: ${sgn(cs.strength.HK.spread)} points versus the index (IC ${cs.strength.HK.ic}, t = ${cs.strength.HK.t}).`,
    detail: [
      `Relative strength: HK ${sgn(cs.strength.HK.spread)} points (t ${cs.strength.HK.t}); US ${sgn(cs.strength.US.spread)} (t ${cs.strength.US.t}).`,
      `Timing score: HK ${sgn(cs.timing.HK.spread)} (t ${cs.timing.HK.t}); US ${sgn(cs.timing.US.spread)} (t ${cs.timing.US.t}), so no ranking edge.`,
      `Short-term outlook, 1-month hold: HK ${sgn(cs.outlookShort.HK.spread)}, US ${sgn(cs.outlookShort.US.spread)}.`,
      'A t-statistic of about 2 or more is the usual bar for "probably not luck"; only HK relative strength clears it.'
    ],
    inApp: 'Stock Analysis > trade plan',
    code: 'research/crosssection.mjs, research/results/crosssection.md'
  },
  {
    id: 'evidence-forecast', category: 'evidence', title: 'Evidence: price projections versus a random walk',
    tags: ['forecast evidence', 'random walk', 'theil u', 'holt', 'projection accuracy', 'price target accuracy'],
    summary: `${ft.hold}-day projections were scored against "the price will not change". Theil\'s U was ${ft.HK.theilU} in Hong Kong and ${ft.US.theilU} in the US (above 1 = worse than no change). The old straight-line Holt projection scored ${ft.HK.oldHoltU} and ${ft.US.oldHoltU}.`,
    detail: [
      `Forecasts tested: ${ft.HK.n} (HK) and ${ft.US.n} (US) from ${ft.from}.`,
      `Direction right: ${ft.HK.hitRate}% (HK), ${ft.US.hitRate}% (US), essentially a coin flip.`,
      `The 95% range contained the outcome ${ft.HK.coverage95}% (HK) and ${ft.US.coverage95}% (US) of the time, so the ranges are honest even though the centre line is not informative.`
    ],
    inApp: 'Stock Analysis > projection',
    code: 'research/forecast.mjs (FORECAST_TEST)'
  },
  {
    id: 'evidence-volatility', category: 'evidence', title: 'Evidence: volatility forecasts',
    tags: ['volatility evidence', 'garch evidence', 'qlike', 'risk forecast accuracy'],
    summary: 'GARCH(1,1) beat the flat one-year volatility estimate in both markets and at both horizons (about 4–13% lower error), while keeping 95% ranges close to 95% coverage. EWMA was not better over 6 months.',
    detail: [
      'HK: error ratio versus flat 0.962 (10 days) and 0.965 (120 days).',
      'US: 0.897 (10 days) and 0.869 (120 days).',
      'This is why ranges, stops and targets in the app are sized with GARCH.'
    ],
    inApp: 'Stock Analysis > ranges and trade plan',
    code: 'research/volatility.mjs, research/results/volatility.md'
  },
  {
    id: 'evidence-trade-plan', category: 'evidence', title: 'Evidence: trade-plan odds calibration',
    tags: ['calibration', 'brier', 'plan odds', 'target probability', 'stop probability', 'win rate'],
    summary: 'Past trade plans were replayed from 2019. The raw short-term plans said about 37% would reach the target first; about 30% did. The app now corrects stated odds with this history.',
    detail: [
      'Short-term (10-day) plans after 2023: raw stated 36.8%, corrected 28.3%, actual 31.5%.',
      'Roughly a third of plans hit neither target nor stop within the horizon.',
      PLAN_CALIB.long ? 'Long-term plans are corrected too.' : 'Long-term (120-day) plans are not corrected: the correction did not help on later data.',
      'Average result per short-term plan was about 0.1–0.3% before costs, smaller than the costs of trading in Hong Kong.'
    ],
    inApp: 'Stock Analysis > trade plan odds',
    code: 'research/calibration.mjs, src/lib/horizonModel.js (PLAN_CALIB)'
  },
  {
    id: 'evidence-biases', category: 'evidence', title: 'Research pitfalls A.F.A. corrects for',
    tags: ['bias', 'survivorship', 'look-ahead', 'overfitting', 'data snooping', 'multiple testing', 'overlap', 'newey west', 'backtest pitfalls'],
    summary: 'Backtests flatter results unless they guard against look-ahead bias, survivorship bias, overlapping returns, testing many ideas at once and tuning on the test period. A.F.A.\'s studies address each one.',
    detail: [
      'Look-ahead: every signal uses only data known on that day; walk-forward refits use only outcomes already known.',
      'Overlap: daily samples of 10 or 120-day returns overlap, so t-statistics use Newey–West corrections.',
      'Multiple testing: about 100 states were tested, so Benjamini–Hochberg false-discovery control is applied.',
      'Market moves: returns are measured against the Hang Seng Index or S&P 500, so a rising market does not look like skill.',
      'Survivorship: the universe is today\'s large caps, which flatters momentum, so effects are shrunk by 25%.',
      'Reproducibility: the price snapshot and scripts are committed in research/ and can be re-run.'
    ],
    code: 'research/README.md'
  }
];
