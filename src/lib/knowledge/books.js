// Knowledge base: what A.F.A. took from the books Yuki supplied (Dec 2026).
// Every entry is a summary in our own words. Quotes are kept short and attributed.
// `source` names the book; `appIdea` says how A.F.A. could use the idea (ideas only, not built unless stated in inApp).
//
// Trading books (methods coded in src/lib/priceAction.js and tested in research/price_action.mjs):
//   Frank Miller, "Secrets on Reversal Trading"
//   "ICT Trading Bible", Part 1 (Inner Circle Trader concepts)
//   Brian Hale, "The Only Technical Analysis Book You Will Ever Need"
// Wealth and planning books (knowledge only, no app changes):
//   Napoleon Hill, "Think and Grow Rich" workbook edition (Fotinos and Gold)
//   Adam Khoo, "Secrets of Self-Made Millionaires"
//   A personal financial planning case study (Malaysia, 2013)
//   Synpulse, "Cracking the Wealth Code" (wealth services for neobanks)
import { PA_EVIDENCE } from '../priceAction.js';

const MILLER = 'Frank Miller, "Secrets on Reversal Trading"';
const ICT = '"ICT Trading Bible", Part 1';
const HALE = 'Brian Hale, "The Only Technical Analysis Book You Will Ever Need"';
const HILL = 'Napoleon Hill, "Think and Grow Rich" (workbook edition, Fotinos and Gold)';
const KHOO = 'Adam Khoo, "Secrets of Self-Made Millionaires"';
const PLAN = 'Personal Financial Planning case study (Malaysia, 2013)';
const SYN = 'Synpulse, "Cracking the Wealth Code"';

// ---------- price-action evidence, read from the study output so it never drifts ----------
const pa = PA_EVIDENCE || {};
const st = pa.states || {};
const su = pa.setups || {};
const sgn = (x) => (x > 0 ? `+${x}` : `${x}`);
const stateLine = (key, label) => {
  const s = st[key];
  if (!s) return null;
  return `${label}: ${sgn(s[0])}% vs the index after 2 weeks, ${sgn(s[3])}% after 6 months (hit rate ${sgn(s[4])} points).`;
};
const setupLine = (key, label) => {
  const s = su[key];
  if (!s) return null;
  return `${label}: ${s.n} trades, won ${s.win}% (break-even before costs: ${s.breakeven}%), average ${sgn(s.avgR)}R after costs (t ${s.tR}).`;
};
const passed = [...(pa.fdrPass?.short || []), ...(pa.fdrPass?.long || [])];

export const BOOK_ENTRIES = [
  // ===================== Trading books =====================
  {
    id: 'book-miller-3ms', category: 'book', title: 'Miller\'s three-move reversal (3MS)',
    source: MILLER,
    tags: ['3ms', 'three move', 'reversal', 'reversal trading', 'frank miller', 'trend reversal', 'neckline', 'higher low', 'lower high', 'double bottom', 'double top'],
    summary: 'A trend only reverses after three moves: price fails to make a new extreme, then closes through the last swing point (the neckline), then pulls back and holds above (or below) that broken level. Enter on the third move, not on the first sign of weakness.',
    detail: [
      'Minimum trend: at least one higher high and two higher lows (mirror for a downtrend). Without it there is nothing to reverse.',
      'Move 1: the market fails to make a new high (or low). Move 2: a close through the neckline, the swing that created the last extreme. Move 3: a retest that holds the broken neckline.',
      'Best at a key support or resistance zone that has been touched several times, ideally one visible on the weekly chart.',
      'Stop beyond the extreme; first target at the next key zone. Miller wants at least 1:3 reward to risk.',
      'Candles (pin bars, engulfing bars) are confirmation at the zone, not signals on their own.'
    ],
    inApp: 'Stock Analysis > Price action (3MS stage tile and "Book setup today")',
    code: 'src/lib/priceAction.js (msBull/msBear states, reversal3ms setup)'
  },
  {
    id: 'book-miller-levels-risk', category: 'book', title: 'Key support and resistance, and Miller\'s risk rules',
    source: MILLER,
    tags: ['support', 'resistance', 'key level', 'key zone', 'supply', 'demand', 'risk management', '2% rule', 'position size', 'reward to risk', 'risk reward', 'money management'],
    summary: 'Draw zones, not lines: areas where price turned several times. Trade only from key zones, size every position so a stop costs at most 2% of the account, risk no more than 6% of the account in a month, and take only trades with at least three times as much upside as risk.',
    detail: [
      'A zone gets stronger with each clean touch and with higher-timeframe agreement (weekly beats daily).',
      'Old resistance that breaks often becomes support, and the other way round.',
      'Position size = (account × 2%) ÷ (entry − stop). The stop decides the size, not the other way round.',
      'With 1:3 trades you can be wrong two times out of three and still roughly break even before costs.',
      `Quote: "never risk more than 2%" (${MILLER}).`
    ],
    appIdea: 'Paper trading could suggest a position size from the 2% rule and block trades below 1:2 reward to risk.',
    inApp: 'Stock Analysis > Price action (key zones list)',
    code: 'src/lib/priceAction.js (zones, extremeAtKey)'
  },
  {
    id: 'book-ict-premium-discount', category: 'book', title: 'ICT: dealing range, premium, discount and OTE',
    source: ICT,
    tags: ['ict', 'inner circle trader', 'premium', 'discount', 'dealing range', 'ote', 'optimal trade entry', 'equilibrium', 'fibonacci', 'top down', 'smart money'],
    summary: 'Take the latest swing range. Above its midpoint (equilibrium) price is at a premium, below it at a discount. ICT buys in discount and sells in premium, with the best entries in the "optimal trade entry" zone, a 62% to 79% retracement of the last leg.',
    detail: [
      'Work top-down: monthly and weekly charts set the direction, the daily chart sets the range, a lower timeframe times the entry.',
      'In an uptrend, wait for a pullback into discount; in a downtrend, a rally into premium.',
      'The book describes price as moving between pools of liquidity driven by large ("smart money") traders.',
      'It notes a "quarterly shift" roughly every 3 to 4 months, when markets often reverse or pause, so the bigger picture should be reviewed each quarter.'
    ],
    inApp: 'Stock Analysis > Price action (range position tile, OTE band)',
    code: 'src/lib/priceAction.js (range, pd, oteLong/oteShort)'
  },
  {
    id: 'book-ict-pd-arrays', category: 'book', title: 'ICT: order blocks, breakers and fair value gaps',
    source: ICT,
    tags: ['order block', 'breaker block', 'mitigation block', 'fair value gap', 'fvg', 'imbalance', 'liquidity void', 'displacement', 'pd array'],
    summary: 'An order block is the last opposite-colour candle before a strong move that breaks structure; price often returns to it. A fair value gap is a three-candle gap where the middle candle moved so fast that the first and third do not overlap. Both are treated as zones where price may react on a retest.',
    detail: [
      'Bullish order block: the last down candle before a displacement up through a swing high. Bearish: the mirror.',
      'Breaker block: an order block that failed and was broken; it often flips role. Mitigation block: a similar zone after a failed swing.',
      'Liquidity void: a long one-sided run with little trading, which price often comes back to fill.',
      'A.F.A. codes a gap as at least 0.25 ATR and an order block as a displacement body of at least 1 ATR.'
    ],
    inApp: 'Stock Analysis > Price action (order blocks and gaps list)',
    code: 'src/lib/priceAction.js (fvgs, orderBlocks)'
  },
  {
    id: 'book-ict-liquidity', category: 'book', title: 'ICT: liquidity pools, sweeps and market structure shifts',
    source: ICT,
    tags: ['liquidity', 'liquidity pool', 'liquidity sweep', 'stop hunt', 'stop run', 'equal highs', 'equal lows', 'turtle soup', 'market structure shift', 'mss', 'break of structure', 'bos'],
    summary: 'Stops collect above old highs and below old lows, especially equal highs or lows. ICT expects price to run those stops ("sweep liquidity") and then reverse; the reversal is confirmed by a market structure shift, a close through the last minor swing in the new direction. A failed breakout of this kind is called turtle soup.',
    detail: [
      'Double tops and bottoms are read as liquidity targets rather than as reliable reversal patterns.',
      'Entry after the sweep and the shift, stop beyond the sweep, target the opposite liquidity pool.',
      'The book\'s arithmetic: with 3:1 trades, winning only 30% of the time still leaves a profit (3 wins × 3R minus 7 losses = +2R per 10 trades, before costs).'
    ],
    inApp: 'Stock Analysis > Price action (liquidity above and below)',
    code: 'src/lib/priceAction.js (sweepLow/sweepHigh, mssBull/mssBear, sweep setup)'
  },
  {
    id: 'book-hale-indicators', category: 'book', title: 'Hale: core indicators and how to combine them',
    source: HALE,
    tags: ['brian hale', 'technical analysis', 'indicator', 'moving average', 'rsi', 'macd', 'bollinger', 'stochastic', 'volume rsi', 'on balance volume', 'confluence'],
    summary: 'Use a few indicators that measure different things (trend, momentum, volume) and act only when they agree. Moving averages define trend, RSI and stochastics measure momentum, Bollinger Bands measure volatility, and volume confirms whether a move has participation.',
    detail: [
      'Volume RSI applies the RSI formula to up-volume versus down-volume; crossing 50 suggests buyers or sellers taking control.',
      'Divergence (price makes a new high, momentum does not) is a warning, not a trade on its own.',
      'Indicators lag; they describe what has happened. Price structure comes first.',
      `Quote: "the trend is your friend" (popular saying, discussed by ${HALE}).`
    ],
    inApp: 'Stock Analysis > Indicators & patterns; Price action (volume RSI)',
    code: 'src/lib/indicators.js; src/lib/priceAction.js (volumeRsi)'
  },
  {
    id: 'book-hale-trendlines-patterns', category: 'book', title: 'Hale: trendlines, chart patterns and breakouts on volume',
    source: HALE,
    tags: ['trendline', 'trend line', 'chart pattern', 'breakout', 'breakdown', 'head and shoulders', 'triangle', 'flag', 'cup and handle', 'channel', 'volume breakout'],
    summary: 'A trendline joins at least two swing lows (or highs); a close through it signals the trend may be weakening. Classic patterns (head and shoulders, triangles, flags, cup and handle) are most useful when the breakout comes on clearly higher volume.',
    detail: [
      'A.F.A. tests a 55-day high or low broken on at least 1.5 times average volume.',
      'Measured-move targets: the pattern\'s height projected from the breakout point.',
      'False breakouts are common; wait for a close, and use a stop back inside the pattern.'
    ],
    inApp: 'Stock Analysis > Price action (active signals: trendline break, breakout on volume)',
    code: 'src/lib/priceAction.js (trendlineBreakUp/Down, breakoutVolUp, breakdownVolDown)'
  },
  {
    id: 'book-hale-styles-stops', category: 'book', title: 'Hale: trading styles, trailing stops and the big picture',
    source: HALE,
    tags: ['trading style', 'day trading', 'swing trading', 'position trading', 'trailing stop', 'stop loss', 'cut losses', 'yield curve', 'inverted yield curve', 'recession'],
    summary: 'Pick a style that fits your time: day trading (minutes to hours), swing trading (days to weeks) or position trading (months). Protect every trade with a stop and trail it behind new swing points as the trade works. Watch the macro backdrop: an inverted yield curve preceded the 2008 recession.',
    detail: [
      'Cut losses quickly and let winners run; a trailing stop does both mechanically.',
      'Longer styles need fewer decisions and pay less in costs, which matters for small accounts.',
      'Keep a journal of every trade to learn which setups actually work for you.'
    ],
    appIdea: 'Paper trading could add a trailing-stop order type and a trade journal with win rate by setup.'
  },
  {
    id: 'evidence-price-action', category: 'evidence', title: 'Do the trading-book methods work? A.F.A.\'s test',
    source: `${MILLER}; ${ICT}; ${HALE}`,
    tags: ['price action', 'does price action work', 'does ict work', 'ict smart money', 'is ict profitable', 'do trading books work', 'book methods', 'ict work', 'smart money work', '3ms work', 'order block work', 'liquidity sweep work', 'backtest', 'trading book evidence'],
    summary: `A.F.A. coded the three books' methods and tested them on ${pa.universe || '100 large caps'} (${pa.period || '2019–2026'}), measured against the index with a strict multiple-testing check. Only one signal passed: ${passed.length ? passed.map(k => (k === 'breakoutVolUp' ? 'a 55-day breakout on high volume (6-month horizon)' : k)).join(', ') : 'none'}. The book setups as a whole lost money after costs.`,
    detail: [
      stateLine('breakoutVolUp', 'Breakout on volume (Hale)'),
      stateLine('msBull3Key', '3MS bullish reversal at a key zone (Miller)'),
      stateLine('obBullRetest', 'Bullish order block retest (ICT)'),
      stateLine('sweepEqualLows', 'Sweep of equal lows (ICT)'),
      setupLine('sweep+', 'ICT liquidity-sweep longs'),
      setupLine('reversal3ms+key', 'Miller 3MS longs at key zones'),
      setupLine('ictContinuation+', 'ICT order block / gap longs'),
      pa.allLong ? `All book setups, long: ${pa.allLong.n} trades, ${sgn(pa.allLong.avgR)}R each on average after costs.` : null,
      'Reading: the methods are a useful way to describe a chart (where the zones and swings are), but they are not a proven edge on daily large-cap stocks. Treat setups as ideas to study, never as signals to follow blindly.'
    ].filter(Boolean),
    inApp: 'Stock Analysis > Price action (evidence under each setup and signal)',
    code: 'research/price_action.mjs, research/results/price-action.md'
  },

  // ===================== Napoleon Hill =====================
  {
    id: 'book-hill-six-steps', category: 'book', title: 'Hill: six steps to turn a goal into money',
    source: HILL,
    tags: ['think and grow rich', 'napoleon hill', 'desire', 'definite goal', 'goal setting', 'six steps', 'written goal', 'affirmation', 'burning desire'],
    summary: 'Hill\'s method for any money goal: (1) fix the exact amount, (2) decide what you will give in return, (3) set a definite date, (4) make a plan and start at once, (5) write it all in one short statement, (6) read that statement aloud twice a day, morning and night.',
    detail: [
      'Vague wishes ("plenty of money") do not work; the amount and the date must be exact.',
      'Start the plan now, whether or not you feel ready.',
      `Quote: "Fix in your mind the exact amount of money you desire." (${HILL}).`
    ],
    appIdea: 'Goal set-up could ask for amount, date and "what I will do", save it as a one-line goal statement, and show it in the morning and evening nudge.'
  },
  {
    id: 'book-hill-principles', category: 'book', title: 'Hill: the principles behind achievement',
    source: HILL,
    tags: ['think and grow rich', 'faith', 'autosuggestion', 'auto-suggestion', 'specialized knowledge', 'imagination', 'organized planning', 'decision', 'persistence', 'master mind', 'mastermind', 'subconscious'],
    summary: 'Hill\'s thirteen steps run from desire through faith, autosuggestion (repeating your goal with feeling), specialised knowledge, imagination, organised planning, decision, persistence and the "Master Mind" (a small group that supports your plan), to the subconscious mind, the brain and the "sixth sense".',
    detail: [
      'Specialised knowledge only pays when it is organised into a plan and used.',
      'Decide quickly and change your mind slowly; most failures decide slowly and change often.',
      'Persistence is a habit you can build: a definite goal, a plan, a mind closed to discouragement, and supportive friends.',
      'The Master Mind: two or more people working in harmony towards a definite purpose.'
    ],
    appIdea: 'An accountability buddy or small savings circle (shared goal progress) is a modern Master Mind.'
  },
  {
    id: 'book-hill-fears', category: 'book', title: 'Hill: the six basic fears and procrastination',
    source: HILL,
    tags: ['fear', 'six fears', 'fear of poverty', 'procrastination', 'indecision', 'doubt', 'money mindset', 'self sabotage'],
    summary: 'Hill names six fears that hold people back: poverty, criticism, ill health, loss of love, old age and death. The fear of poverty shows up as indifference, indecision, doubt, worry, over-caution and procrastination, and he treats it as a state of mind you can change.',
    detail: [
      'Procrastination, the opposite of decision, is the common enemy he asks the reader to beat first.',
      'The workbook asks you to list your own symptoms and replace each with a specific action.'
    ],
    appIdea: 'When a user keeps postponing a planned step (no savings transfer this month), the chat could name the pattern gently and offer one small action.'
  },

  // ===================== Adam Khoo =====================
  {
    id: 'book-khoo-seven-steps', category: 'book', title: 'Khoo: seven steps to financial abundance',
    source: KHOO,
    tags: ['adam khoo', 'self-made millionaire', 'seven steps', 'financial plan', 'wealth plan', 'millionaire mindset', 'increase income'],
    summary: 'Khoo\'s formula: (1) a millionaire mindset, (2) clear financial goals, (3) a written financial plan, (4) massively increase income, (5) manage money and cut expenses, (6) grow money through investing and compounding, (7) protect it with insurance and legal structures.',
    detail: [
      'Income and spending are both levers; most people only think about one.',
      'Raising income: create more value, ask for the raise, build a side business or online income.',
      'Protection comes last in the list but is required before the plan is complete.'
    ],
    appIdea: 'The action plan could be grouped under these seven steps so users see which step they are on.'
  },
  {
    id: 'book-khoo-habits', category: 'book', title: 'Khoo: nine habits of self-made millionaires',
    source: KHOO,
    tags: ['adam khoo', 'habits', 'millionaire habits', 'delayed gratification', 'responsibility', 'proactive', 'integrity', 'commitment', 'failure'],
    summary: 'The nine habits: always exceed expectations, be proactive, take 100% responsibility, delay gratification, do what you love, act with integrity, be fully committed, turn failure into learning, and respect money.',
    detail: [
      'Delayed gratification is the money habit at the centre: invest first, spend what is left.',
      'He contrasts the poor habit "spend > invest" with the rich habit "invest > spend".'
    ],
    appIdea: 'A habit tracker could reward streaks such as "invested before spending" or "no impulse buys this week".'
  },
  {
    id: 'book-khoo-wealth-levels', category: 'book', title: 'Khoo: how wealthy are you? The four levels of wealth',
    source: KHOO,
    tags: ['adam khoo', 'level of wealth', 'four levels', 'financial stability', 'financial security', 'financial freedom', 'financial abundance', 'passive income', 'runway', 'months of freedom'],
    summary: 'Khoo measures wealth in time: liquid assets ÷ (monthly expenses − passive income) = how many months you could live without working. Level 1, stability: 6 months of expenses in cash plus life and hospital cover. Level 2, security: passive income covers basic expenses. Level 3, freedom: it covers your current lifestyle. Level 4, abundance: it covers your dream lifestyle.',
    detail: [
      'Liquid assets exclude your home, car and compulsory retirement funds (CPF, 401k, MPF).',
      'Passive income: dividends, interest, rent, royalties, business profit that continues without your work.',
      'Each level has its own target number and date; work out the monthly saving needed to reach it.'
    ],
    appIdea: 'A "wealth in months" metric and a four-level ladder on the dashboard, each level with a target and a projected date.'
  },
  {
    id: 'book-khoo-cash-flow', category: 'book', title: 'Khoo: frugality, tracking and getting out of debt',
    source: KHOO,
    tags: ['adam khoo', 'frugal', 'live below your means', 'track expenses', 'expense tracking', 'consumer debt', 'credit card debt', 'minimum payment', 'cut expenses', 'lifestyle inflation'],
    summary: 'Self-made millionaires live well below their means. Unmanaged, spending rises to match income. Track every dollar daily (about 15 minutes), review a monthly income statement, cut 20–30% of spending that adds little to your life, avoid consumer debt, and pay credit cards in full every month.',
    detail: [
      'Three debt steps: no new consumer debt apart from home and transport; pay cards in full; put an extra 10% of income towards loan principal.',
      'Avoid debt above about 6% interest; card and overdraft debt at 2% a month is 24% a year.',
      'Used properly (paid in full), cards give an interest-free period, rewards and an automatic spending record.',
      `Quote: "If you cannot save ten cents out of a dollar, you will not save $100,000 out of a million." (${KHOO}).`
    ],
    appIdea: 'A lifestyle-inflation alert when spending grows faster than income, and a "15 minutes a day" review streak.'
  },
  {
    id: 'book-khoo-baskets', category: 'book', title: 'Khoo: the four money baskets',
    source: KHOO,
    tags: ['adam khoo', 'money baskets', 'asset allocation', 'security basket', 'growth basket', 'luxury basket', 'save 15%', 'savings allocation', 'reinvest'],
    summary: 'Save 15–20% of income and split it into four baskets: security (cash, deposits, insurance, extra loan repayment), growth (index funds and good mutual funds), high growth (a portfolio of 10–12 carefully chosen stocks) and luxury (for enjoyment). Fill the security basket with 3–6 months of expenses before investing.',
    detail: [
      'Younger savers and those with more knowledge can put more into the growth baskets.',
      'Leave growth money untouched for 5–10 years so compounding can work; hold through market drops.',
      'His rule: reinvest 80% of investment returns and move 20% of the returns (never the capital) to the luxury basket.',
      'Caution: the book\'s target returns (8.6–25% a year) are optimistic; A.F.A.\'s own research found no reliable way to pick stocks that beat the index.'
    ],
    appIdea: 'Savings "pockets" named after the four baskets, with the security basket filled first and the luxury basket funded only from gains.'
  },
  {
    id: 'book-khoo-stock-criteria', category: 'book', title: 'Khoo: eight criteria for buying a great business at a great price',
    source: KHOO,
    tags: ['adam khoo', 'warren buffett', 'value investing', 'stock picking', 'intrinsic value', 'economic moat', 'roe', 'return on equity', 'debt to earnings', 'capex', 'margin of safety'],
    summary: 'Buy a business, not a ticker: (1) consistently rising sales and earnings, (2) a lasting competitive advantage, (3) clear future growth drivers, (4) conservative debt (long-term debt under 3–4 times net profit), (5) return on equity above 15% consistently, (6) low capital spending needed to stay in business, (7) honest, capable management, and (8) a price below intrinsic value.',
    detail: [
      'Intrinsic value = operating cash flow projected 10 years at its past growth rate, discounted to today, divided by shares.',
      'If a great company is too expensive, wait for bad news to push the price below value.',
      'Sell when a criterion breaks for good or the price far exceeds value, not because of a fixed % gain or loss.',
      'The market is driven by fear and greed in the short run; decide by criteria, not emotion.'
    ],
    appIdea: 'Stock Analysis could show this as an 8-point checklist (several items are already computed: growth, ROE, debt, valuation gap).'
  },

  // ===================== Financial planning case study =====================
  {
    id: 'book-planning-process', category: 'book', title: 'The personal financial planning process',
    source: PLAN,
    tags: ['financial planning', 'financial plan', 'write a financial plan', 'make a financial plan', 'planning process', 'goal priority', 'financial health check', 'cash flow plan', 'review', 'life goals'],
    summary: 'A full plan follows set steps: gather data and check financial health, list goals and rank them, project cash flow year by year, then plan each area (protection, retirement, big purchases, education, holidays, tax, investment, debt and housing, estate), and review the plan regularly, for example every six months.',
    detail: [
      'The case study ranks goals: protection first, then retirement, then the rest in order of date and importance.',
      'Cash flow is projected for every year until retirement, with income growth, tax and inflation, so you can see the years when money is tight.',
      'Each goal gets its own cost, date, inflation rate and funding method.'
    ],
    appIdea: 'A guided "build my plan" wizard that walks through these areas and schedules a six-monthly review reminder.'
  },
  {
    id: 'book-planning-areas', category: 'book', title: 'Planning each life area: protection, education, retirement and estate',
    source: PLAN,
    tags: ['insurance planning', 'life insurance', 'medical insurance', 'critical illness', 'education fund', 'retirement planning', 'epf', 'estate planning', 'will', 'car purchase'],
    summary: 'Each area gets a number. Protection: enough life cover that dependants could live on it, plus medical and critical-illness cover that rises with medical costs. Education: future cost using a higher education inflation (about 6% a year in the case). Retirement: the monthly income wanted, inflated to the retirement year, against what compulsory savings will provide. Estate: a will and nominations so assets pass smoothly.',
    detail: [
      'Medical costs rise faster than general prices, so cover should be reviewed and increased over time.',
      'Retirement in the case relies on compulsory savings (Malaysia\'s EPF, similar to Hong Kong\'s MPF) plus their dividends.',
      'Big purchases such as a car are planned with the loan cost, insurance and running costs, not just the price.'
    ],
    appIdea: 'Education and retirement calculators that use separate inflation rates, and an "insurance gap" check based on income and dependants.'
  },

  // ===================== Cracking the Wealth Code =====================
  {
    id: 'book-wealth-code-features', category: 'book', title: 'How digital banks build saving habits',
    source: SYN,
    tags: ['neobank', 'digital bank', 'virtual bank', 'round up', 'round-ups', 'savings pockets', 'goal pockets', 'automatic saving', 'save when paid', 'financial health score', 'vitality money'],
    summary: 'Neobanks turn saving into an automatic habit: round-ups move spare change from each card payment into savings (or investments), "pockets" ring-fence money for named goals, and save-on-payday rules move money before it can be spent. Discovery Bank\'s Vitality Money scores five controllable behaviours, such as having enough savings, managing short-term debt and planning for retirement, and rewards improvement.',
    detail: [
      'Examples in the e-book include N26 and Chime round-ups, Revolut Pockets and Acorns, which invests the round-ups.',
      'The point is to move customers from spending, to saving, to investing, inside the same app.'
    ],
    appIdea: 'Round-up savings, goal pockets and a save-on-payday rule; A.F.A.\'s financial health score already mirrors the "behaviour score" idea and could reward month-on-month improvement.'
  },
  {
    id: 'book-wealth-code-archetypes', category: 'book', title: 'Four kinds of (non-)investors and how to help each',
    source: SYN,
    tags: ['investor type', 'archetype', 'investment readiness', 'willingness to invest', 'financial knowledge', 'segment', 'nudges', 'first investment'],
    summary: 'Customers sit on two axes, knowledge and willingness to invest. Informed non-investors (know a lot, choose not to) need low-risk products. Uninformed non-investors need education and small first steps. Uninformed but willing customers need simple tools and guidance and are the easiest to help. Informed, willing investors need a better product and service than they already use.',
    detail: [
      'Signals of readiness: steady saving and an emergency fund, idle cash, use of budgeting tools and calculators, reading educational content, and responses to tips.',
      'Life events such as marriage or buying a home change goals and readiness.'
    ],
    appIdea: 'Place each user on this grid from data A.F.A. already has (savings rate, emergency fund, quiz or chat activity) and tailor what the chat suggests next.'
  },
  {
    id: 'book-wealth-code-strategies', category: 'book', title: 'Ways an app can offer wealth building',
    source: SYN,
    tags: ['wealth management', 'robo advisor', 'robo-advisor', 'fund supermarket', 'micro investing', 'investment journey', 'financial education', 'behavioural nudge'],
    summary: 'Three strategies: offer wealth products inside the app, build integrated journeys from saving to investing, and use education plus behavioural nudges (such as reminders to review a portfolio). Five business models: robo-advice, fund-based savings, a fund supermarket, trading-led apps and crypto.',
    detail: [
      'Education works best when it is short, personal and tied to the user\'s own behaviour.',
      'Reminders to rebalance or review keep long-term investors on track.'
    ],
    appIdea: 'A.F.A. fits the "education plus nudges" strategy: link each nudge to a short knowledge entry and a next step (save, pay down, invest).'
  }
];
