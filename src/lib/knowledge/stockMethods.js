// Knowledge base: stock analysis and prediction methods, as A.F.A. implements them.
// Each entry explains the idea in plain language, how the app computes it and what to keep in mind.
// What the methods were actually worth on real data lives in evidence.js (numbers pulled from the study constants).
//
// Entry shape (shared by every file in this folder):
//   id        unique key
//   category  'method' | 'evidence' | 'finance' | 'feature'
//   title     short name
//   tags      extra search words (synonyms, abbreviations)
//   summary   one or two sentences: what it is and why it matters
//   detail    short plain-text points: how it is calculated, how to read it, caveats
//   inApp     where the user sees it in the app (optional)
//   code      where it is implemented (optional, for developers)
//   region    'HK' when the entry only applies to Hong Kong (optional)

export const STOCK_METHODS = [
  // ---------- Approaches to prediction ----------
  {
    id: 'prediction-overview', category: 'method', title: 'How stock prediction works (and its limits)',
    tags: ['predict', 'prediction', 'forecast', 'forecasting', 'stock price prediction', 'approaches', 'efficient market', 'random walk', 'can you predict'],
    summary: 'There are four main families of stock prediction: technical analysis (price and volume patterns), fundamental analysis (what the business is worth), statistical time-series models, and machine learning, often combined with news sentiment. Prices are close to a random walk over days and weeks, so every method has a small edge at best.',
    detail: [
      'Technical analysis assumes past price and volume behaviour repeats. A.F.A. measures each indicator against what actually followed it, instead of trusting its textbook meaning.',
      'Fundamental analysis estimates a fair value from earnings, cash flow, dividends and peer multiples. It matters most over months to years.',
      'Time-series models (exponential smoothing, ARIMA, GARCH) project prices or volatility. Volatility is far more predictable than direction.',
      'Machine learning (random forests, gradient boosting, LSTM neural networks) and news-sentiment models are popular in research projects. Published accuracy often shrinks once tested out of sample, after trading costs and without look-ahead bias.',
      'Efficient-market view: public information is quickly priced in, so a reliable, large edge is rare. Good practice is to compare any model with a "no change" (random-walk) benchmark and to report ranges and probabilities, not single prices.',
      'A.F.A. therefore shows an outlook with odds, a fair-value range and a risk-sized trade plan, and labels how strong the historical evidence is.'
    ],
    inApp: 'Investments > Stock Analysis'
  },
  {
    id: 'ml-sentiment-models', category: 'method', title: 'Machine learning and news-sentiment prediction',
    tags: ['machine learning', 'ml', 'ai', 'neural network', 'lstm', 'deep learning', 'random forest', 'xgboost', 'sentiment analysis', 'nlp', 'kronos', 'transformer'],
    summary: 'Machine-learning models learn patterns from past prices, indicators and text such as news headlines. They can capture non-linear effects, but they overfit easily, and many reported accuracies do not survive an honest out-of-sample test.',
    detail: [
      'Typical inputs: lagged returns, technical indicators, volume, fundamentals and a sentiment score per headline or day.',
      'Typical models: linear or logistic regression, random forests and gradient boosting, recurrent networks (LSTM, GRU), and newer transformer models trained on price "tokens" (for example the open-source Kronos model).',
      'Sentiment analysis turns text into a positive or negative score, using a finance word list (such as Loughran–McDonald) or a language model.',
      'Common pitfalls: look-ahead bias (using information not yet known on that day), survivorship bias (only today\'s winners in the sample), tuning on the test period, ignoring trading costs, and reporting direction accuracy without a baseline.',
      'Honest testing: walk-forward (refit, then score on the next unseen period), compare with a random walk, and control for testing many ideas at once (false-discovery control).',
      'In A.F.A., news sentiment is one input to the trade plan (20% weight), and serious news switches off buy signals. Kronos is kept as a benchmark in the research folder rather than shown to users.'
    ],
    inApp: 'Stock Analysis > News',
    code: 'src/lib/newsSentiment.js, research/kronos/'
  },
  {
    id: 'news-sentiment', category: 'method', title: 'Company news sentiment score',
    tags: ['news', 'headline', 'sentiment', 'severe news', 'profit warning', 'loughran mcdonald'],
    summary: 'A.F.A. scores each company headline from −1 to +1 with a finance word list, weights recent news more, and flags severe events such as fraud, a trading halt or a profit warning.',
    detail: [
      'Positive words (beats, upgrade, buyback, raises guidance) and negative words (misses, downgrade, probe, layoffs) are counted. A negation just before a word flips it ("fails to rebound").',
      'Phrases that mean the opposite of their words are handled first, for example "loss narrows" counts as good news.',
      'Recent headlines count more: a 3-day half-life.',
      'Severe events (fraud, delisting, bankruptcy, profit warning, short-seller report) cap the signal at Hold for about two weeks.',
      'Word lists are fast and transparent but miss sarcasm and context, so the score is a supporting input, never the main one.'
    ],
    inApp: 'Stock Analysis > News and trade plan',
    code: 'src/lib/newsSentiment.js'
  },

  // ---------- Technical indicators ----------
  {
    id: 'moving-averages', category: 'method', title: 'Moving averages (SMA, EMA, golden and death cross)',
    tags: ['sma', 'ema', 'moving average', '50-day', '200-day', '20-day', 'golden cross', 'death cross', 'trend'],
    summary: 'A moving average smooths the price to show the trend. Price above the 200-day average is the classic sign of a long-term uptrend; a 50-day average crossing above the 200-day is a "golden cross", below is a "death cross".',
    detail: [
      'SMA = simple average of the last n closes. EMA weights recent days more (smoothing factor 2 ÷ (n + 1)), so it reacts faster.',
      'A.F.A. uses the 20, 50 and 200-day SMAs and the 12/26-day EMAs.',
      'Being more than 10% above or below the 50-day average is treated as "stretched".',
      'In A.F.A.\'s study, price below the 200-day average was one of the few states that passed false-discovery control at 6 months (it tended to lag the index). Short-term crossovers had little edge.'
    ],
    inApp: 'Stock Analysis > Indicator table and chart',
    code: 'src/lib/indicators.js (sma, ema)'
  },
  {
    id: 'macd', category: 'method', title: 'MACD',
    tags: ['macd', 'moving average convergence divergence', 'signal line', 'histogram', 'momentum'],
    summary: 'MACD is the 12-day EMA minus the 26-day EMA; its 9-day EMA is the signal line. MACD crossing above the signal line is read as bullish momentum.',
    detail: [
      'Histogram = MACD − signal; growing bars mean momentum is building.',
      'Divergence: price makes a new low but MACD does not (bullish), or the reverse (bearish).',
      'In A.F.A.\'s study, MACD crossovers had almost no edge over 2 weeks or 6 months once returns were measured against the index.'
    ],
    inApp: 'Stock Analysis > Indicator table',
    code: 'src/lib/indicators.js (macd)'
  },
  {
    id: 'rsi', category: 'method', title: 'RSI (Relative Strength Index)',
    tags: ['rsi', 'relative strength index', 'overbought', 'oversold', '70', '30', 'wilder', 'divergence'],
    summary: 'RSI measures the speed of recent gains versus losses on a 0–100 scale (14 days by default). Above 70 is called overbought and below 30 oversold.',
    detail: [
      'RSI = 100 − 100 ÷ (1 + average gain ÷ average loss), using Wilder\'s smoothing.',
      'Textbook reading: sell when overbought, buy when oversold. Strong stocks can stay overbought for months.',
      'In A.F.A.\'s study, RSI above 70 was followed by slightly better, not worse, returns versus the index over 6 months (strength tends to persist). "RSI climbing back above 30" passed false-discovery control at 6 months but pointed down, not up.',
      'Not to be confused with "relative strength" against other stocks, which is a different measure (see relative strength score).'
    ],
    inApp: 'Stock Analysis > Indicator table',
    code: 'src/lib/indicators.js (rsi)'
  },
  {
    id: 'stochastic-kd', category: 'method', title: 'Stochastic oscillator, KD and Williams %R',
    tags: ['stochastic', 'kd', '%k', '%d', 'williams %r', 'oversold', 'overbought'],
    summary: 'The stochastic oscillator shows where today\'s close sits within the recent high–low range (0–100). Below 20 is oversold, above 80 overbought. KD is the version popular in Asia; Williams %R is the same idea on a −100 to 0 scale.',
    detail: [
      '%K = (close − lowest low) ÷ (highest high − lowest low) × 100 over 14 days (9 for KD); %D is its 3-day average.',
      'Crossings of %K and %D are used as timing signals.',
      'In A.F.A.\'s study, neither oversold nor overbought readings had a reliable edge against the index.'
    ],
    inApp: 'Stock Analysis > Indicator table',
    code: 'src/lib/indicators.js (kd, stochasticSeries)'
  },
  {
    id: 'bollinger', category: 'method', title: 'Bollinger Bands',
    tags: ['bollinger', 'bands', '%b', 'volatility bands', 'standard deviation', 'squeeze'],
    summary: 'Bollinger Bands are a 20-day average with bands 2 standard deviations above and below. A close outside the bands marks an unusually large move; narrow bands (a "squeeze") often come before a big move.',
    detail: [
      '%B shows where the price sits: 0 = lower band, 100 = upper band.',
      'The app also uses the bands as support and resistance levels in the trade plan.',
      'Closing above the upper band was followed by slightly better returns versus the index in the study, the opposite of the "overextended" reading.'
    ],
    inApp: 'Stock Analysis > chart and indicator table',
    code: 'src/lib/indicators.js (bollinger)'
  },
  {
    id: 'trend-strength', category: 'method', title: 'ADX, Ichimoku, Supertrend and Parabolic SAR',
    tags: ['adx', 'di', 'directional', 'ichimoku', 'cloud', 'supertrend', 'parabolic sar', 'psar', 'trend strength'],
    summary: 'These tools tell you whether a trend exists and which way it points. ADX above 25 means a strong trend; Ichimoku, Supertrend and Parabolic SAR give trend direction and trailing stop levels.',
    detail: [
      'ADX (14) measures trend strength regardless of direction; +DI above −DI means up.',
      'Ichimoku: price above the cloud is an uptrend, below is a downtrend, inside is unclear.',
      'Supertrend (10, 3) flips when price crosses an ATR-based band. Parabolic SAR dots trail below price in an uptrend.',
      'A.F.A. averages seven trend readings into a "trend consensus". In the study, the classic trend readings had no edge for timing a single stock, so the timing score leans slightly against the consensus.'
    ],
    inApp: 'Stock Analysis > Indicator table',
    code: 'src/lib/indicators.js (adxSeries, ichimokuSeries, supertrendSeries, signalSeries)'
  },
  {
    id: 'volume-indicators', category: 'method', title: 'Volume indicators (OBV, Chaikin money flow, volume oscillator)',
    tags: ['volume', 'obv', 'on-balance volume', 'chaikin', 'cmf', 'money flow', 'volume oscillator', 'accumulation'],
    summary: 'Volume indicators check whether buying or selling pressure is behind a move. Rising on-balance volume or positive Chaikin money flow suggests accumulation.',
    detail: [
      'OBV adds the day\'s volume on up days and subtracts it on down days.',
      'Chaikin money flow (20) weights volume by where the close sits in the day\'s range; above +0.1 is buying pressure, below −0.1 selling pressure.',
      'Volume oscillator compares 5-day with 20-day average volume.',
      'Effects in the study were small (well under 1% versus the index).'
    ],
    inApp: 'Stock Analysis > Indicator table',
    code: 'src/lib/indicators.js (obvSeries), src/lib/horizonModel.js'
  },
  {
    id: 'support-resistance', category: 'method', title: 'Support, resistance, pivot points and Fibonacci levels',
    tags: ['support', 'resistance', 'pivot', 'fibonacci', 'retracement', 'swing high', 'swing low', 'levels'],
    summary: 'Support is a price where buying has stopped falls before; resistance is where selling has capped rises. A.F.A. finds them from recent swing highs and lows, moving averages, Bollinger Bands and Fibonacci retracements.',
    detail: [
      'Swing high or low: a day higher (lower) than the 5 days on each side, over the last 120 days.',
      'Fibonacci retracements (23.6%, 38.2%, 50%, 61.8%, 78.6%) of the last big swing are used as candidate levels.',
      'Weekly pivot points (P, R1, S1) come from last week\'s high, low and close.',
      'The trade plan places the entry near the closest support and the stop just below it.'
    ],
    inApp: 'Stock Analysis > trade plan',
    code: 'src/lib/indicators.js (supportResistance, fibonacciLevels)'
  },
  {
    id: 'atr-volatility', category: 'method', title: 'Volatility: ATR, standard deviation, Sharpe ratio and drawdown',
    tags: ['volatility', 'atr', 'average true range', 'standard deviation', 'risk', 'sharpe', 'drawdown', 'max drawdown', 'beta'],
    summary: 'Volatility is how much a price swings. ATR gives a typical daily move in dollars; annual volatility is the yearly standard deviation of returns. Sharpe ratio is return per unit of risk; maximum drawdown is the worst fall from a peak.',
    detail: [
      'ATR (14) = Wilder average of the true range (the largest of high−low, high−previous close, previous close−low).',
      'Annual volatility = standard deviation of daily log returns × √252.',
      'Sharpe ratio = (annual return − risk-free rate) ÷ annual volatility. Above 1 is good for a single stock.',
      'Maximum drawdown shows the pain an investor would have lived through.',
      'In the study, calmer-than-usual stocks did better versus the index over 6 months and wilder ones did worse (the low-volatility effect).'
    ],
    inApp: 'Stock Analysis > risk figures',
    code: 'src/lib/indicators.js (atr, annualVolatility, sharpe, maxDrawdown)'
  },
  {
    id: 'garch', category: 'method', title: 'GARCH volatility forecast',
    tags: ['garch', 'ewma', 'volatility forecast', 'risk forecast', 'volatility clustering'],
    summary: 'GARCH(1,1) forecasts volatility by assuming calm and stormy periods cluster, then fade back to the stock\'s normal level. A.F.A. uses it to size price ranges, stops and targets.',
    detail: [
      'Next variance = long-run level × (1 − a − b) + a × yesterday\'s squared return + b × yesterday\'s variance.',
      'Fitted on the last 500 days by a small likelihood grid; longer horizons drift towards the long-run level.',
      'In A.F.A.\'s tests GARCH beat the flat one-year volatility in both Hong Kong and the US (see the volatility evidence).'
    ],
    inApp: 'Stock Analysis > outlook ranges and trade plan',
    code: 'src/lib/indicators.js (volForecast)'
  },
  {
    id: 'price-forecast', category: 'method', title: 'Price projection (damped Holt on log prices)',
    tags: ['holt', 'exponential smoothing', 'damped trend', 'price forecast', 'projection', 'arima', 'time series', 'theil'],
    summary: 'A.F.A. projects the price 20 trading days ahead with damped exponential smoothing on log prices and a 95% range from recent volatility. On real data it was no better than assuming no change, so it is shown as a range, not a target.',
    detail: [
      'Log prices make the trend a percentage; damping makes the trend fade instead of running forever; the range can never go below zero.',
      'The 95% range widens with the square root of time (the random-walk rule).',
      'The older straight-line Holt projection was much worse than a random walk and is kept only as a benchmark.',
      'The projection no longer feeds the trade plan.'
    ],
    inApp: 'Stock Analysis > projection chart',
    code: 'src/lib/indicators.js (logForecast, holtForecast)'
  },
  {
    id: 'bootstrap-simulation', category: 'method', title: 'Monte Carlo and bootstrap simulation',
    tags: ['monte carlo', 'simulation', 'bootstrap', 'scenarios', 'paths', 'probability', 'fat tails'],
    summary: 'A.F.A. simulates 1,500 possible price paths by resampling the stock\'s own past daily returns in 5-day blocks. This keeps fat tails and jumps that a normal distribution misses, and gives odds for hitting a target or stop.',
    detail: [
      'Uses about two years of daily log returns, re-centred on a small drift and rescaled to today\'s GARCH volatility.',
      'Barrier odds (target first, stop first, neither) also use a continuity correction, because intraday highs and lows touch levels that daily closes miss.',
      'Simulations show a spread of outcomes, not a prediction of which one will happen.'
    ],
    inApp: 'Stock Analysis > trade plan odds',
    code: 'src/lib/indicators.js (bootstrapPaths), src/lib/horizonModel.js (barrierOdds)'
  },
  {
    id: 'candlestick-patterns', category: 'method', title: 'Candlestick patterns',
    tags: ['candlestick', 'candle', 'hammer', 'doji', 'engulfing', 'harami', 'morning star', 'evening star', 'shooting star', 'three white soldiers', 'three black crows'],
    summary: 'Candlestick patterns read one to three days of open, high, low and close as signs of buyers or sellers taking control, for example a hammer after a fall or an evening star after a rise.',
    detail: [
      'A.F.A. detects 23 candle patterns (hammer, doji, engulfing, harami, stars, soldiers and crows, tweezers, kickers and more).',
      'Each pattern is shown with what actually followed it in the study, not only its textbook meaning. Most had no reliable edge, and some worked in reverse.',
      'Evening star was one of the few to pass false-discovery control at 6 months.'
    ],
    inApp: 'Stock Analysis > Patterns',
    code: 'src/lib/horizonModel.js (PATTERNS, EVIDENCE)'
  },
  {
    id: 'chart-patterns', category: 'method', title: 'Chart, harmonic and divergence patterns',
    tags: ['chart pattern', 'double top', 'double bottom', 'head and shoulders', 'triangle', 'flag', 'wedge', 'cup and handle', 'breakout', 'harmonic', 'gartley', 'abcd', 'divergence'],
    summary: 'Chart patterns are multi-week shapes such as double tops, head and shoulders, triangles, flags and cup-with-handle. A breakout from the shape is the signal.',
    detail: [
      'A.F.A. detects 24 chart, harmonic (ABCD, Gartley) and RSI/MACD divergence patterns using a 6% zigzag of swing points.',
      'In the study, the downside breakdowns (flat-base breakdown, descending triangle, bear flag, double top) were the most reliable, and mostly as warnings.',
      'Rare patterns have few examples, so large-looking numbers can be noise; the app shrinks every effect by 25%.'
    ],
    inApp: 'Stock Analysis > Patterns',
    code: 'src/lib/horizonModel.js (PATTERNS, zigzag)'
  },

  // ---------- Scores and models ----------
  {
    id: 'relative-strength', category: 'method', title: 'Relative strength score (momentum versus other stocks)',
    tags: ['relative strength', 'momentum', '12-month momentum', '12-1', '52-week high', 'factor', 'cross-sectional', 'ranking'],
    summary: 'The relative strength score ranks a stock against Hong Kong blue chips on nearness to its 52-week high, 12-month momentum (skipping the last month), position versus the 200-day average and low volatility. It was the only score with a clear edge in A.F.A.\'s research, and only in Hong Kong.',
    detail: [
      'Weights: 30% 52-week-high nearness, 30% 12-1 month momentum, 20% 200-day trend, 20% low volatility, each turned into a percentile.',
      'Score runs from −1 (weakest) to +1 (strongest).',
      'Momentum is one of the best-documented market effects (Jegadeesh and Titman, 1993), but it can reverse sharply in crashes.',
      'It carries 15% of the trade-plan signal.'
    ],
    inApp: 'Stock Analysis > trade plan',
    code: 'src/lib/indicators.js (factorValues, relativeStrengthScore)'
  },
  {
    id: 'timing-score', category: 'method', title: 'Timing score (short-term mean reversion)',
    tags: ['timing', 'mean reversion', 'contrarian', 'oversold bounce', 'short-term reversal'],
    summary: 'The timing score leans towards buying after a 1-month fall and against a crowded trend: 50% 1-month reversal (stronger when ADX shows a trend), 30% contrary to the trend consensus, 20% recent events such as an RSI divergence or a new 55-day low.',
    detail: [
      'Runs from −1 to +1 and carries 35% of the trade-plan signal.',
      'Its first study looked strong, but the re-run measured against the index found little edge, so treat it as weak evidence.'
    ],
    inApp: 'Stock Analysis > trade plan',
    code: 'src/lib/indicators.js (signalSeries)'
  },
  {
    id: 'horizon-outlook', category: 'method', title: '2-week and 6-month outlook',
    tags: ['outlook', 'short-term', 'long-term', '2 weeks', '6 months', 'probability up', 'composite score', 'signal', 'buy', 'sell', 'hold'],
    summary: 'The outlook gives the odds that the stock beats its normal behaviour over about 2 weeks and 6 months, built from what each indicator state and pattern was actually followed by, measured against the index.',
    detail: [
      'Starts from the stock\'s own base rate of rising over that horizon, blended with the market average.',
      'Adds a calibrated composite score and half the effect of any active state that passed false-discovery control; the total shift is capped at ±20 points.',
      'For 6 months, the valuation gap adds up to ±3 points.',
      'Shows drivers, what would change the picture (triggers with prices), a range sized by GARCH volatility, and a stop and target with calibrated odds.',
      'Serious company news caps the signal at Hold.'
    ],
    inApp: 'Stock Analysis > Outlook',
    code: 'src/lib/horizonModel.js (horizonOutlook)'
  },
  {
    id: 'trade-plan', category: 'method', title: 'Trade plan: entry, stop-loss, take-profit and signal',
    tags: ['trade plan', 'entry', 'stop loss', 'take profit', 'target', 'risk reward', 'position', 'buy price', 'sell price', 'expected value'],
    summary: 'The trade plan suggests an entry zone near support, a stop-loss below it, and the take-profit that maximises expected profit on simulated paths, with odds of reaching each within the horizon.',
    detail: [
      'Entry: between the price and the nearest support plus a quarter ATR. Stop: below support by half an ATR, at least 1.5 ATR below entry.',
      'Take-profit: among prices with at least a 30% chance of being hit first, the one with the highest expected profit per share over 60 trading days.',
      'Signal weights: timing 35%, relative strength 15%, valuation 30% (full weight only outside the fair-value range), news 20%.',
      'Trading costs (stamp duty, fees, spread) are included.',
      'Odds are corrected with what happened to similar past plans, because the raw model was too optimistic.',
      'Education only: a plan is a structured way to think about risk, not advice to trade.'
    ],
    inApp: 'Stock Analysis > Trade plan',
    code: 'src/lib/indicators.js (tradePlan), src/lib/horizonModel.js (PLAN_CALIB)'
  },
  {
    id: 'position-sizing', category: 'method', title: 'Risk management and position sizing',
    tags: ['position size', 'risk management', 'stop loss', 'diversification', 'how much to buy', '1% rule', 'risk per trade'],
    summary: 'Decide how much you could lose before deciding how much to buy. A common rule is to risk no more than 1–2% of the portfolio on one trade: position size = amount at risk ÷ (entry − stop).',
    detail: [
      'Example: HK$100,000 portfolio, 1% risk = HK$1,000; entry HK$50, stop HK$46 → at most 250 shares.',
      'Keep any single stock to a modest share of total investments, and keep an emergency fund outside the market.',
      'Expected value per share = P(target) × gain − P(stop) × loss; a high win rate can still lose money if losses are larger than gains.'
    ],
    inApp: 'Stock Analysis > trade plan; Paper Trading'
  },

  // ---------- Valuation ----------
  {
    id: 'valuation-overview', category: 'method', title: 'Fair value: how A.F.A. values a stock',
    tags: ['valuation', 'fair value', 'intrinsic value', 'undervalued', 'overvalued', 'cheap', 'expensive', 'median'],
    summary: 'A.F.A. estimates fair value with several models (P/E multiple, earnings DCF, free-cash-flow DCF, dividend discount, peer multiples) and uses their median, with a pessimistic-to-optimistic range.',
    detail: [
      'The range moves growth ±3 points, the required return ∓1 point and multiples ±15%.',
      'Valuation only enters the signal at full weight when the price is outside the range.',
      'Company figures (EPS, growth, beta, free cash flow, book value) come from a nightly data job; users can override them.',
      'Valuations are very sensitive to growth and discount-rate assumptions; small changes move the answer a lot.'
    ],
    inApp: 'Stock Analysis > Valuation',
    code: 'src/lib/indicators.js (valuationModels, valuationRange, valuationScore)'
  },
  {
    id: 'dcf', category: 'method', title: 'Discounted cash flow (DCF) and reverse DCF',
    tags: ['dcf', 'discounted cash flow', 'free cash flow', 'fcf', 'terminal value', 'reverse dcf', 'implied growth', 'present value'],
    summary: 'A DCF values a company as the present value of its future earnings or cash flows. A reverse DCF asks the opposite: what growth does today\'s price already assume?',
    detail: [
      'Earnings DCF: 5 years of EPS growing at g, discounted at r, plus an exit value of EPS × terminal P/E.',
      'Free-cash-flow DCF: 5 years of FCF per share, then 2.5% perpetual growth (Gordon formula for the terminal value).',
      'Reverse DCF: A.F.A. solves for the 5-year growth that makes the DCF equal the price; compare it with realistic growth.'
    ],
    inApp: 'Stock Analysis > Valuation',
    code: 'src/lib/indicators.js (dcfValue, impliedGrowth)'
  },
  {
    id: 'pe-peers', category: 'method', title: 'P/E, P/B, EV/EBITDA, PEG and peer comparison',
    tags: ['pe', 'p/e', 'price earnings', 'pb', 'p/b', 'price to book', 'ev/ebitda', 'peg', 'multiples', 'peers', 'relative valuation'],
    summary: 'Multiples compare price with earnings (P/E), book value (P/B) or operating profit (EV/EBITDA). A.F.A. compares a stock with the median of peers in the same market and industry.',
    detail: [
      'Peers: same market and industry, or the same sector if fewer than 4 have data. Negative or extreme multiples are dropped.',
      'Mainland companies reporting in CNY but trading in HKD are converted so the comparison is like for like.',
      'PEG-style fair P/E used by the app: 8 + 1.2 × growth %, kept between 8 and 35.',
      'Low multiples can mean cheap or a business in decline (a "value trap").'
    ],
    inApp: 'Stock Analysis > Valuation > peers',
    code: 'src/lib/fundamentals.js (multiplesOf, peerComparison), src/lib/indicators.js (pegFairPe)'
  },
  {
    id: 'ddm-graham', category: 'method', title: 'Dividend discount model and Graham formula',
    tags: ['ddm', 'dividend discount', 'gordon growth', 'dividend', 'graham', 'benjamin graham', 'yield'],
    summary: 'The dividend discount model values a share as next year\'s dividend ÷ (required return − dividend growth). The Graham formula EPS × (8.5 + 2g) is shown for reference only.',
    detail: [
      'DDM only works when the required return is above dividend growth and the company pays a steady dividend.',
      'Graham\'s 1962 constants assumed 1960s bond yields, so A.F.A. leaves it out of the median.'
    ],
    inApp: 'Stock Analysis > Valuation',
    code: 'src/lib/indicators.js (valuationModels)'
  },
  {
    id: 'capm', category: 'method', title: 'Required return (CAPM and beta)',
    tags: ['capm', 'beta', 'discount rate', 'required return', 'cost of equity', 'risk-free', 'equity risk premium', 'erp'],
    summary: 'The discount rate in a DCF is the return investors require: risk-free rate + beta × equity risk premium (CAPM). A.F.A. uses 4.5% as the premium for US stocks and 5.5% for Hong Kong.',
    detail: [
      'Beta measures how much a stock moves with the market (1 = same as the market).',
      'Raw beta is pulled a third of the way towards 1 (Blume adjustment) and kept within 0.3–2.5.',
      'The result is kept between risk-free + 2 points and 20%.'
    ],
    inApp: 'Stock Analysis > Valuation inputs',
    code: 'src/lib/fundamentals.js (capmDiscount)'
  },
  {
    id: 'trading-costs', category: 'method', title: 'Trading costs (stamp duty, fees and spread)',
    tags: ['trading cost', 'fees', 'commission', 'stamp duty', 'spread', 'levy', 'tick size', 'brokerage'],
    summary: 'Every trade costs money: in Hong Kong 0.1% stamp duty each way plus exchange fees, levies and commission; in the US small SEC and FINRA fees on sales. Half the bid-ask spread is also lost.',
    detail: [
      'A buy plus a sell of about HK$100,000 in Hong Kong costs about 0.4% with the app\'s assumed commission, against about 0.01% in the US (before the spread). Frequent trading needs a real edge to pay for this.',
      'Hong Kong prices move in fixed tick sizes that grow with the price.',
      'Paper Trading and the trade plan both include these costs.'
    ],
    inApp: 'Paper Trading; Stock Analysis > trade plan',
    code: 'src/lib/tradingCosts.js'
  },
  {
    id: 'warrants-cbbc', category: 'method', title: 'Warrants and CBBCs (leveraged products)', region: 'HK',
    tags: ['warrant', 'cbbc', 'callable bull bear', 'derivative', 'leverage', 'knock out', 'mandatory call'],
    summary: 'Derivative warrants and callable bull/bear contracts (CBBCs) are leveraged bets on a stock or index listed in Hong Kong. They can expire worthless, and a CBBC is called early (knocked out) if the price touches its call level.',
    detail: [
      'Small moves in the underlying become large moves in the product, both ways.',
      'Time decay and issuer pricing work against holders; most retail holders lose money on them.',
      'A.F.A. recognises them by code range and name and labels them as leveraged.'
    ],
    inApp: 'Investments > Other assets; Paper Trading',
    code: 'src/components/OtherAssets.jsx, src/components/PaperTrading.jsx'
  },
  {
    id: 'crypto-basics', category: 'method', title: 'Crypto assets',
    tags: ['crypto', 'bitcoin', 'btc', 'ethereum', 'eth', 'stablecoin', 'usdt', 'usdc', 'coin', 'digital asset'],
    summary: 'Crypto prices are far more volatile than stocks (Bitcoin\'s yearly volatility is often 50% or more), trade every day of the week and have no earnings to value. Keep them a small slice of investments.',
    detail: [
      'A.F.A. prices 9 major coins live from CoinGecko, including the stablecoins USDT and USDC.',
      'The personal plan caps crypto at 2%, 5% or 10% of investments for conservative, moderate or aggressive profiles.',
      'Stablecoins aim to track the US dollar but carry issuer and platform risk; exchange failures have wiped out deposits before.',
      'A.F.A.\'s stock studies do not cover crypto, so the stock outlook does not apply to coins.'
    ],
    inApp: 'Investments > Other assets',
    code: 'src/components/OtherAssets.jsx'
  }
];
