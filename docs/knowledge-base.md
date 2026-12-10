# A.F.A. financial knowledge base

_Generated from `src/lib/knowledge/` by `npm run knowledge:doc`. Edit the source files, not this one._

The AI chat looks up the entries that match each question and uses them for facts and numbers. Research numbers are read
from the same constants the app uses (`src/lib/horizonModel.js`), so they update when the studies in `research/` are re-run.

94 entries.

## Stock analysis and prediction methods (30)

- [How stock prediction works (and its limits)](#prediction-overview)
- [Machine learning and news-sentiment prediction](#ml-sentiment-models)
- [Company news sentiment score](#news-sentiment)
- [Moving averages (SMA, EMA, golden and death cross)](#moving-averages)
- [MACD](#macd)
- [RSI (Relative Strength Index)](#rsi)
- [Stochastic oscillator, KD and Williams %R](#stochastic-kd)
- [Bollinger Bands](#bollinger)
- [ADX, Ichimoku, Supertrend and Parabolic SAR](#trend-strength)
- [Volume indicators (OBV, Chaikin money flow, volume oscillator)](#volume-indicators)
- [Support, resistance, pivot points and Fibonacci levels](#support-resistance)
- [Volatility: ATR, standard deviation, Sharpe ratio and drawdown](#atr-volatility)
- [GARCH volatility forecast](#garch)
- [Price projection (damped Holt on log prices)](#price-forecast)
- [Monte Carlo and bootstrap simulation](#bootstrap-simulation)
- [Candlestick patterns](#candlestick-patterns)
- [Chart, harmonic and divergence patterns](#chart-patterns)
- [Relative strength score (momentum versus other stocks)](#relative-strength)
- [Timing score (short-term mean reversion)](#timing-score)
- [2-week and 6-month outlook](#horizon-outlook)
- [Trade plan: entry, stop-loss, take-profit and signal](#trade-plan)
- [Risk management and position sizing](#position-sizing)
- [Fair value: how A.F.A. values a stock](#valuation-overview)
- [Discounted cash flow (DCF) and reverse DCF](#dcf)
- [P/E, P/B, EV/EBITDA, PEG and peer comparison](#pe-peers)
- [Dividend discount model and Graham formula](#ddm-graham)
- [Required return (CAPM and beta)](#capm)
- [Trading costs (stamp duty, fees and spread)](#trading-costs)
- [Warrants and CBBCs (leveraged products)](#warrants-cbbc)
- [Crypto assets](#crypto-basics)

### <a id="prediction-overview"></a>How stock prediction works (and its limits)

There are four main families of stock prediction: technical analysis (price and volume patterns), fundamental analysis (what the business is worth), statistical time-series models, and machine learning, often combined with news sentiment. Prices are close to a random walk over days and weeks, so every method has a small edge at best.

- Technical analysis assumes past price and volume behaviour repeats. A.F.A. measures each indicator against what actually followed it, instead of trusting its textbook meaning.
- Fundamental analysis estimates a fair value from earnings, cash flow, dividends and peer multiples. It matters most over months to years.
- Time-series models (exponential smoothing, ARIMA, GARCH) project prices or volatility. Volatility is far more predictable than direction.
- Machine learning (random forests, gradient boosting, LSTM neural networks) and news-sentiment models are popular in research projects. Published accuracy often shrinks once tested out of sample, after trading costs and without look-ahead bias.
- Efficient-market view: public information is quickly priced in, so a reliable, large edge is rare. Good practice is to compare any model with a "no change" (random-walk) benchmark and to report ranges and probabilities, not single prices.
- A.F.A. therefore shows an outlook with odds, a fair-value range and a risk-sized trade plan, and labels how strong the historical evidence is.

**In the app:** Investments > Stock Analysis

<sub>id `prediction-overview` · search tags: predict, prediction, forecast, forecasting, stock price prediction, approaches, efficient market, random walk, can you predict</sub>

### <a id="ml-sentiment-models"></a>Machine learning and news-sentiment prediction

Machine-learning models learn patterns from past prices, indicators and text such as news headlines. They can capture non-linear effects, but they overfit easily, and many reported accuracies do not survive an honest out-of-sample test.

- Typical inputs: lagged returns, technical indicators, volume, fundamentals and a sentiment score per headline or day.
- Typical models: linear or logistic regression, random forests and gradient boosting, recurrent networks (LSTM, GRU), and newer transformer models trained on price "tokens" (for example the open-source Kronos model).
- Sentiment analysis turns text into a positive or negative score, using a finance word list (such as Loughran–McDonald) or a language model.
- Common pitfalls: look-ahead bias (using information not yet known on that day), survivorship bias (only today's winners in the sample), tuning on the test period, ignoring trading costs, and reporting direction accuracy without a baseline.
- Honest testing: walk-forward (refit, then score on the next unseen period), compare with a random walk, and control for testing many ideas at once (false-discovery control).
- In A.F.A., news sentiment is one input to the trade plan (20% weight), and serious news switches off buy signals. Kronos is kept as a benchmark in the research folder rather than shown to users.

**In the app:** Stock Analysis > News · **Code:** `src/lib/newsSentiment.js, research/kronos/`

<sub>id `ml-sentiment-models` · search tags: machine learning, ml, ai, neural network, lstm, deep learning, random forest, xgboost, sentiment analysis, nlp, kronos, transformer</sub>

### <a id="news-sentiment"></a>Company news sentiment score

A.F.A. scores each company headline from −1 to +1 with a finance word list, weights recent news more, and flags severe events such as fraud, a trading halt or a profit warning.

- Positive words (beats, upgrade, buyback, raises guidance) and negative words (misses, downgrade, probe, layoffs) are counted. A negation just before a word flips it ("fails to rebound").
- Phrases that mean the opposite of their words are handled first, for example "loss narrows" counts as good news.
- Recent headlines count more: a 3-day half-life.
- Severe events (fraud, delisting, bankruptcy, profit warning, short-seller report) cap the signal at Hold for about two weeks.
- Word lists are fast and transparent but miss sarcasm and context, so the score is a supporting input, never the main one.

**In the app:** Stock Analysis > News and trade plan · **Code:** `src/lib/newsSentiment.js`

<sub>id `news-sentiment` · search tags: news, headline, sentiment, severe news, profit warning, loughran mcdonald</sub>

### <a id="moving-averages"></a>Moving averages (SMA, EMA, golden and death cross)

A moving average smooths the price to show the trend. Price above the 200-day average is the classic sign of a long-term uptrend; a 50-day average crossing above the 200-day is a "golden cross", below is a "death cross".

- SMA = simple average of the last n closes. EMA weights recent days more (smoothing factor 2 ÷ (n + 1)), so it reacts faster.
- A.F.A. uses the 20, 50 and 200-day SMAs and the 12/26-day EMAs.
- Being more than 10% above or below the 50-day average is treated as "stretched".
- In A.F.A.'s study, price below the 200-day average was one of the few states that passed false-discovery control at 6 months (it tended to lag the index). Short-term crossovers had little edge.

**In the app:** Stock Analysis > Indicator table and chart · **Code:** `src/lib/indicators.js (sma, ema)`

<sub>id `moving-averages` · search tags: sma, ema, moving average, 50-day, 200-day, 20-day, golden cross, death cross, trend</sub>

### <a id="macd"></a>MACD

MACD is the 12-day EMA minus the 26-day EMA; its 9-day EMA is the signal line. MACD crossing above the signal line is read as bullish momentum.

- Histogram = MACD − signal; growing bars mean momentum is building.
- Divergence: price makes a new low but MACD does not (bullish), or the reverse (bearish).
- In A.F.A.'s study, MACD crossovers had almost no edge over 2 weeks or 6 months once returns were measured against the index.

**In the app:** Stock Analysis > Indicator table · **Code:** `src/lib/indicators.js (macd)`

<sub>id `macd` · search tags: macd, moving average convergence divergence, signal line, histogram, momentum</sub>

### <a id="rsi"></a>RSI (Relative Strength Index)

RSI measures the speed of recent gains versus losses on a 0–100 scale (14 days by default). Above 70 is called overbought and below 30 oversold.

- RSI = 100 − 100 ÷ (1 + average gain ÷ average loss), using Wilder's smoothing.
- Textbook reading: sell when overbought, buy when oversold. Strong stocks can stay overbought for months.
- In A.F.A.'s study, RSI above 70 was followed by slightly better, not worse, returns versus the index over 6 months (strength tends to persist). "RSI climbing back above 30" passed false-discovery control at 6 months but pointed down, not up.
- Not to be confused with "relative strength" against other stocks, which is a different measure (see relative strength score).

**In the app:** Stock Analysis > Indicator table · **Code:** `src/lib/indicators.js (rsi)`

<sub>id `rsi` · search tags: rsi, relative strength index, overbought, oversold, 70, 30, wilder, divergence</sub>

### <a id="stochastic-kd"></a>Stochastic oscillator, KD and Williams %R

The stochastic oscillator shows where today's close sits within the recent high–low range (0–100). Below 20 is oversold, above 80 overbought. KD is the version popular in Asia; Williams %R is the same idea on a −100 to 0 scale.

- %K = (close − lowest low) ÷ (highest high − lowest low) × 100 over 14 days (9 for KD); %D is its 3-day average.
- Crossings of %K and %D are used as timing signals.
- In A.F.A.'s study, neither oversold nor overbought readings had a reliable edge against the index.

**In the app:** Stock Analysis > Indicator table · **Code:** `src/lib/indicators.js (kd, stochasticSeries)`

<sub>id `stochastic-kd` · search tags: stochastic, kd, %k, %d, williams %r, oversold, overbought</sub>

### <a id="bollinger"></a>Bollinger Bands

Bollinger Bands are a 20-day average with bands 2 standard deviations above and below. A close outside the bands marks an unusually large move; narrow bands (a "squeeze") often come before a big move.

- %B shows where the price sits: 0 = lower band, 100 = upper band.
- The app also uses the bands as support and resistance levels in the trade plan.
- Closing above the upper band was followed by slightly better returns versus the index in the study, the opposite of the "overextended" reading.

**In the app:** Stock Analysis > chart and indicator table · **Code:** `src/lib/indicators.js (bollinger)`

<sub>id `bollinger` · search tags: bollinger, bands, %b, volatility bands, standard deviation, squeeze</sub>

### <a id="trend-strength"></a>ADX, Ichimoku, Supertrend and Parabolic SAR

These tools tell you whether a trend exists and which way it points. ADX above 25 means a strong trend; Ichimoku, Supertrend and Parabolic SAR give trend direction and trailing stop levels.

- ADX (14) measures trend strength regardless of direction; +DI above −DI means up.
- Ichimoku: price above the cloud is an uptrend, below is a downtrend, inside is unclear.
- Supertrend (10, 3) flips when price crosses an ATR-based band. Parabolic SAR dots trail below price in an uptrend.
- A.F.A. averages seven trend readings into a "trend consensus". In the study, the classic trend readings had no edge for timing a single stock, so the timing score leans slightly against the consensus.

**In the app:** Stock Analysis > Indicator table · **Code:** `src/lib/indicators.js (adxSeries, ichimokuSeries, supertrendSeries, signalSeries)`

<sub>id `trend-strength` · search tags: adx, di, directional, ichimoku, cloud, supertrend, parabolic sar, psar, trend strength</sub>

### <a id="volume-indicators"></a>Volume indicators (OBV, Chaikin money flow, volume oscillator)

Volume indicators check whether buying or selling pressure is behind a move. Rising on-balance volume or positive Chaikin money flow suggests accumulation.

- OBV adds the day's volume on up days and subtracts it on down days.
- Chaikin money flow (20) weights volume by where the close sits in the day's range; above +0.1 is buying pressure, below −0.1 selling pressure.
- Volume oscillator compares 5-day with 20-day average volume.
- Effects in the study were small (well under 1% versus the index).

**In the app:** Stock Analysis > Indicator table · **Code:** `src/lib/indicators.js (obvSeries), src/lib/horizonModel.js`

<sub>id `volume-indicators` · search tags: volume, obv, on-balance volume, chaikin, cmf, money flow, volume oscillator, accumulation</sub>

### <a id="support-resistance"></a>Support, resistance, pivot points and Fibonacci levels

Support is a price where buying has stopped falls before; resistance is where selling has capped rises. A.F.A. finds them from recent swing highs and lows, moving averages, Bollinger Bands and Fibonacci retracements.

- Swing high or low: a day higher (lower) than the 5 days on each side, over the last 120 days.
- Fibonacci retracements (23.6%, 38.2%, 50%, 61.8%, 78.6%) of the last big swing are used as candidate levels.
- Weekly pivot points (P, R1, S1) come from last week's high, low and close.
- The trade plan places the entry near the closest support and the stop just below it.

**In the app:** Stock Analysis > trade plan · **Code:** `src/lib/indicators.js (supportResistance, fibonacciLevels)`

<sub>id `support-resistance` · search tags: support, resistance, pivot, fibonacci, retracement, swing high, swing low, levels</sub>

### <a id="atr-volatility"></a>Volatility: ATR, standard deviation, Sharpe ratio and drawdown

Volatility is how much a price swings. ATR gives a typical daily move in dollars; annual volatility is the yearly standard deviation of returns. Sharpe ratio is return per unit of risk; maximum drawdown is the worst fall from a peak.

- ATR (14) = Wilder average of the true range (the largest of high−low, high−previous close, previous close−low).
- Annual volatility = standard deviation of daily log returns × √252.
- Sharpe ratio = (annual return − risk-free rate) ÷ annual volatility. Above 1 is good for a single stock.
- Maximum drawdown shows the pain an investor would have lived through.
- In the study, calmer-than-usual stocks did better versus the index over 6 months and wilder ones did worse (the low-volatility effect).

**In the app:** Stock Analysis > risk figures · **Code:** `src/lib/indicators.js (atr, annualVolatility, sharpe, maxDrawdown)`

<sub>id `atr-volatility` · search tags: volatility, atr, average true range, standard deviation, risk, sharpe, drawdown, max drawdown, beta</sub>

### <a id="garch"></a>GARCH volatility forecast

GARCH(1,1) forecasts volatility by assuming calm and stormy periods cluster, then fade back to the stock's normal level. A.F.A. uses it to size price ranges, stops and targets.

- Next variance = long-run level × (1 − a − b) + a × yesterday's squared return + b × yesterday's variance.
- Fitted on the last 500 days by a small likelihood grid; longer horizons drift towards the long-run level.
- In A.F.A.'s tests GARCH beat the flat one-year volatility in both Hong Kong and the US (see the volatility evidence).

**In the app:** Stock Analysis > outlook ranges and trade plan · **Code:** `src/lib/indicators.js (volForecast)`

<sub>id `garch` · search tags: garch, ewma, volatility forecast, risk forecast, volatility clustering</sub>

### <a id="price-forecast"></a>Price projection (damped Holt on log prices)

A.F.A. projects the price 20 trading days ahead with damped exponential smoothing on log prices and a 95% range from recent volatility. On real data it was no better than assuming no change, so it is shown as a range, not a target.

- Log prices make the trend a percentage; damping makes the trend fade instead of running forever; the range can never go below zero.
- The 95% range widens with the square root of time (the random-walk rule).
- The older straight-line Holt projection was much worse than a random walk and is kept only as a benchmark.
- The projection no longer feeds the trade plan.

**In the app:** Stock Analysis > projection chart · **Code:** `src/lib/indicators.js (logForecast, holtForecast)`

<sub>id `price-forecast` · search tags: holt, exponential smoothing, damped trend, price forecast, projection, arima, time series, theil</sub>

### <a id="bootstrap-simulation"></a>Monte Carlo and bootstrap simulation

A.F.A. simulates 1,500 possible price paths by resampling the stock's own past daily returns in 5-day blocks. This keeps fat tails and jumps that a normal distribution misses, and gives odds for hitting a target or stop.

- Uses about two years of daily log returns, re-centred on a small drift and rescaled to today's GARCH volatility.
- Barrier odds (target first, stop first, neither) also use a continuity correction, because intraday highs and lows touch levels that daily closes miss.
- Simulations show a spread of outcomes, not a prediction of which one will happen.

**In the app:** Stock Analysis > trade plan odds · **Code:** `src/lib/indicators.js (bootstrapPaths), src/lib/horizonModel.js (barrierOdds)`

<sub>id `bootstrap-simulation` · search tags: monte carlo, simulation, bootstrap, scenarios, paths, probability, fat tails</sub>

### <a id="candlestick-patterns"></a>Candlestick patterns

Candlestick patterns read one to three days of open, high, low and close as signs of buyers or sellers taking control, for example a hammer after a fall or an evening star after a rise.

- A.F.A. detects 23 candle patterns (hammer, doji, engulfing, harami, stars, soldiers and crows, tweezers, kickers and more).
- Each pattern is shown with what actually followed it in the study, not only its textbook meaning. Most had no reliable edge, and some worked in reverse.
- Evening star was one of the few to pass false-discovery control at 6 months.

**In the app:** Stock Analysis > Patterns · **Code:** `src/lib/horizonModel.js (PATTERNS, EVIDENCE)`

<sub>id `candlestick-patterns` · search tags: candlestick, candle, hammer, doji, engulfing, harami, morning star, evening star, shooting star, three white soldiers, three black crows</sub>

### <a id="chart-patterns"></a>Chart, harmonic and divergence patterns

Chart patterns are multi-week shapes such as double tops, head and shoulders, triangles, flags and cup-with-handle. A breakout from the shape is the signal.

- A.F.A. detects 24 chart, harmonic (ABCD, Gartley) and RSI/MACD divergence patterns using a 6% zigzag of swing points.
- In the study, the downside breakdowns (flat-base breakdown, descending triangle, bear flag, double top) were the most reliable, and mostly as warnings.
- Rare patterns have few examples, so large-looking numbers can be noise; the app shrinks every effect by 25%.

**In the app:** Stock Analysis > Patterns · **Code:** `src/lib/horizonModel.js (PATTERNS, zigzag)`

<sub>id `chart-patterns` · search tags: chart pattern, double top, double bottom, head and shoulders, triangle, flag, wedge, cup and handle, breakout, harmonic, gartley, abcd, divergence</sub>

### <a id="relative-strength"></a>Relative strength score (momentum versus other stocks)

The relative strength score ranks a stock against Hong Kong blue chips on nearness to its 52-week high, 12-month momentum (skipping the last month), position versus the 200-day average and low volatility. It was the only score with a clear edge in A.F.A.'s research, and only in Hong Kong.

- Weights: 30% 52-week-high nearness, 30% 12-1 month momentum, 20% 200-day trend, 20% low volatility, each turned into a percentile.
- Score runs from −1 (weakest) to +1 (strongest).
- Momentum is one of the best-documented market effects (Jegadeesh and Titman, 1993), but it can reverse sharply in crashes.
- It carries 15% of the trade-plan signal.

**In the app:** Stock Analysis > trade plan · **Code:** `src/lib/indicators.js (factorValues, relativeStrengthScore)`

<sub>id `relative-strength` · search tags: relative strength, momentum, 12-month momentum, 12-1, 52-week high, factor, cross-sectional, ranking</sub>

### <a id="timing-score"></a>Timing score (short-term mean reversion)

The timing score leans towards buying after a 1-month fall and against a crowded trend: 50% 1-month reversal (stronger when ADX shows a trend), 30% contrary to the trend consensus, 20% recent events such as an RSI divergence or a new 55-day low.

- Runs from −1 to +1 and carries 35% of the trade-plan signal.
- Its first study looked strong, but the re-run measured against the index found little edge, so treat it as weak evidence.

**In the app:** Stock Analysis > trade plan · **Code:** `src/lib/indicators.js (signalSeries)`

<sub>id `timing-score` · search tags: timing, mean reversion, contrarian, oversold bounce, short-term reversal</sub>

### <a id="horizon-outlook"></a>2-week and 6-month outlook

The outlook gives the odds that the stock beats its normal behaviour over about 2 weeks and 6 months, built from what each indicator state and pattern was actually followed by, measured against the index.

- Starts from the stock's own base rate of rising over that horizon, blended with the market average.
- Adds a calibrated composite score and half the effect of any active state that passed false-discovery control; the total shift is capped at ±20 points.
- For 6 months, the valuation gap adds up to ±3 points.
- Shows drivers, what would change the picture (triggers with prices), a range sized by GARCH volatility, and a stop and target with calibrated odds.
- Serious company news caps the signal at Hold.

**In the app:** Stock Analysis > Outlook · **Code:** `src/lib/horizonModel.js (horizonOutlook)`

<sub>id `horizon-outlook` · search tags: outlook, short-term, long-term, 2 weeks, 6 months, probability up, composite score, signal, buy, sell, hold</sub>

### <a id="trade-plan"></a>Trade plan: entry, stop-loss, take-profit and signal

The trade plan suggests an entry zone near support, a stop-loss below it, and the take-profit that maximises expected profit on simulated paths, with odds of reaching each within the horizon.

- Entry: between the price and the nearest support plus a quarter ATR. Stop: below support by half an ATR, at least 1.5 ATR below entry.
- Take-profit: among prices with at least a 30% chance of being hit first, the one with the highest expected profit per share over 60 trading days.
- Signal weights: timing 35%, relative strength 15%, valuation 30% (full weight only outside the fair-value range), news 20%.
- Trading costs (stamp duty, fees, spread) are included.
- Odds are corrected with what happened to similar past plans, because the raw model was too optimistic.
- Education only: a plan is a structured way to think about risk, not advice to trade.

**In the app:** Stock Analysis > Trade plan · **Code:** `src/lib/indicators.js (tradePlan), src/lib/horizonModel.js (PLAN_CALIB)`

<sub>id `trade-plan` · search tags: trade plan, entry, stop loss, take profit, target, risk reward, position, buy price, sell price, expected value</sub>

### <a id="position-sizing"></a>Risk management and position sizing

Decide how much you could lose before deciding how much to buy. A common rule is to risk no more than 1–2% of the portfolio on one trade: position size = amount at risk ÷ (entry − stop).

- Example: HK$100,000 portfolio, 1% risk = HK$1,000; entry HK$50, stop HK$46 → at most 250 shares.
- Keep any single stock to a modest share of total investments, and keep an emergency fund outside the market.
- Expected value per share = P(target) × gain − P(stop) × loss; a high win rate can still lose money if losses are larger than gains.

**In the app:** Stock Analysis > trade plan; Paper Trading

<sub>id `position-sizing` · search tags: position size, risk management, stop loss, diversification, how much to buy, 1% rule, risk per trade</sub>

### <a id="valuation-overview"></a>Fair value: how A.F.A. values a stock

A.F.A. estimates fair value with several models (P/E multiple, earnings DCF, free-cash-flow DCF, dividend discount, peer multiples) and uses their median, with a pessimistic-to-optimistic range.

- The range moves growth ±3 points, the required return ∓1 point and multiples ±15%.
- Valuation only enters the signal at full weight when the price is outside the range.
- Company figures (EPS, growth, beta, free cash flow, book value) come from a nightly data job; users can override them.
- Valuations are very sensitive to growth and discount-rate assumptions; small changes move the answer a lot.

**In the app:** Stock Analysis > Valuation · **Code:** `src/lib/indicators.js (valuationModels, valuationRange, valuationScore)`

<sub>id `valuation-overview` · search tags: valuation, fair value, intrinsic value, undervalued, overvalued, cheap, expensive, median</sub>

### <a id="dcf"></a>Discounted cash flow (DCF) and reverse DCF

A DCF values a company as the present value of its future earnings or cash flows. A reverse DCF asks the opposite: what growth does today's price already assume?

- Earnings DCF: 5 years of EPS growing at g, discounted at r, plus an exit value of EPS × terminal P/E.
- Free-cash-flow DCF: 5 years of FCF per share, then 2.5% perpetual growth (Gordon formula for the terminal value).
- Reverse DCF: A.F.A. solves for the 5-year growth that makes the DCF equal the price; compare it with realistic growth.

**In the app:** Stock Analysis > Valuation · **Code:** `src/lib/indicators.js (dcfValue, impliedGrowth)`

<sub>id `dcf` · search tags: dcf, discounted cash flow, free cash flow, fcf, terminal value, reverse dcf, implied growth, present value</sub>

### <a id="pe-peers"></a>P/E, P/B, EV/EBITDA, PEG and peer comparison

Multiples compare price with earnings (P/E), book value (P/B) or operating profit (EV/EBITDA). A.F.A. compares a stock with the median of peers in the same market and industry.

- Peers: same market and industry, or the same sector if fewer than 4 have data. Negative or extreme multiples are dropped.
- Mainland companies reporting in CNY but trading in HKD are converted so the comparison is like for like.
- PEG-style fair P/E used by the app: 8 + 1.2 × growth %, kept between 8 and 35.
- Low multiples can mean cheap or a business in decline (a "value trap").

**In the app:** Stock Analysis > Valuation > peers · **Code:** `src/lib/fundamentals.js (multiplesOf, peerComparison), src/lib/indicators.js (pegFairPe)`

<sub>id `pe-peers` · search tags: pe, p/e, price earnings, pb, p/b, price to book, ev/ebitda, peg, multiples, peers, relative valuation</sub>

### <a id="ddm-graham"></a>Dividend discount model and Graham formula

The dividend discount model values a share as next year's dividend ÷ (required return − dividend growth). The Graham formula EPS × (8.5 + 2g) is shown for reference only.

- DDM only works when the required return is above dividend growth and the company pays a steady dividend.
- Graham's 1962 constants assumed 1960s bond yields, so A.F.A. leaves it out of the median.

**In the app:** Stock Analysis > Valuation · **Code:** `src/lib/indicators.js (valuationModels)`

<sub>id `ddm-graham` · search tags: ddm, dividend discount, gordon growth, dividend, graham, benjamin graham, yield</sub>

### <a id="capm"></a>Required return (CAPM and beta)

The discount rate in a DCF is the return investors require: risk-free rate + beta × equity risk premium (CAPM). A.F.A. uses 4.5% as the premium for US stocks and 5.5% for Hong Kong.

- Beta measures how much a stock moves with the market (1 = same as the market).
- Raw beta is pulled a third of the way towards 1 (Blume adjustment) and kept within 0.3–2.5.
- The result is kept between risk-free + 2 points and 20%.

**In the app:** Stock Analysis > Valuation inputs · **Code:** `src/lib/fundamentals.js (capmDiscount)`

<sub>id `capm` · search tags: capm, beta, discount rate, required return, cost of equity, risk-free, equity risk premium, erp</sub>

### <a id="trading-costs"></a>Trading costs (stamp duty, fees and spread)

Every trade costs money: in Hong Kong 0.1% stamp duty each way plus exchange fees, levies and commission; in the US small SEC and FINRA fees on sales. Half the bid-ask spread is also lost.

- A buy plus a sell of about HK$100,000 in Hong Kong costs about 0.4% with the app's assumed commission, against about 0.01% in the US (before the spread). Frequent trading needs a real edge to pay for this.
- Hong Kong prices move in fixed tick sizes that grow with the price.
- Paper Trading and the trade plan both include these costs.

**In the app:** Paper Trading; Stock Analysis > trade plan · **Code:** `src/lib/tradingCosts.js`

<sub>id `trading-costs` · search tags: trading cost, fees, commission, stamp duty, spread, levy, tick size, brokerage</sub>

### <a id="warrants-cbbc"></a>Warrants and CBBCs (leveraged products) (HK only)

Derivative warrants and callable bull/bear contracts (CBBCs) are leveraged bets on a stock or index listed in Hong Kong. They can expire worthless, and a CBBC is called early (knocked out) if the price touches its call level.

- Small moves in the underlying become large moves in the product, both ways.
- Time decay and issuer pricing work against holders; most retail holders lose money on them.
- A.F.A. recognises them by code range and name and labels them as leveraged.

**In the app:** Investments > Other assets; Paper Trading · **Code:** `src/components/OtherAssets.jsx, src/components/PaperTrading.jsx`

<sub>id `warrants-cbbc` · search tags: warrant, cbbc, callable bull bear, derivative, leverage, knock out, mandatory call</sub>

### <a id="crypto-basics"></a>Crypto assets

Crypto prices are far more volatile than stocks (Bitcoin's yearly volatility is often 50% or more), trade every day of the week and have no earnings to value. Keep them a small slice of investments.

- A.F.A. prices 9 major coins live from CoinGecko, including the stablecoins USDT and USDC.
- The personal plan caps crypto at 2%, 5% or 10% of investments for conservative, moderate or aggressive profiles.
- Stablecoins aim to track the US dollar but carry issuer and platform risk; exchange failures have wiped out deposits before.
- A.F.A.'s stock studies do not cover crypto, so the stock outlook does not apply to coins.

**In the app:** Investments > Other assets · **Code:** `src/components/OtherAssets.jsx`

<sub>id `crypto-basics` · search tags: crypto, bitcoin, btc, ethereum, eth, stablecoin, usdt, usdc, coin, digital asset</sub>

## What A.F.A.'s research found (9)

- [What A.F.A.'s research found: the short version](#evidence-summary)
- [Evidence: technical indicators and patterns](#evidence-indicators)
- [Evidence: the 2-week and 6-month outlook model](#evidence-outlook)
- [Evidence: ranking stocks (relative strength, momentum, timing)](#evidence-ranking)
- [Evidence: price projections versus a random walk](#evidence-forecast)
- [Evidence: volatility forecasts](#evidence-volatility)
- [Evidence: trade-plan odds calibration](#evidence-trade-plan)
- [Research pitfalls A.F.A. corrects for](#evidence-biases)
- [Do the trading-book methods work? A.F.A.'s test](#evidence-price-action)

### <a id="evidence-summary"></a>What A.F.A.'s research found: the short version

On 60 Hong Kong and 40 US large caps (2018–2026), measured against the index: technical indicators and patterns have very little edge, no price projection beats "no change", volatility is forecastable, and only relative strength ranks Hong Kong stocks usefully over 6 months.

- Outlook composite, walk-forward from 2021: rank correlation (IC) with the next 2 weeks 0.005 (HK) and 0.007 (US); next 6 months 0.013 and 0.03. An IC near 0 means almost no predictive power.
- Relative strength, HK, 6-month hold: top 20% beat the bottom 20% by 8.21 points versus the index (t = 2.4). In the US it did not work (-2.98 points).
- Price projection, 20 days ahead: Theil's U 1.02 (HK) and 1.05 (US), so slightly worse than assuming no change; direction right about 50.1% of the time.
- GARCH volatility forecasts beat the flat one-year figure in both markets.
- Trade-plan odds were too optimistic before correction; the app now calibrates them against what happened to past plans.
- Caveats: the sample is today's large caps (survivorship bias flatters momentum), so the app shrinks every effect by 25%.
- Takeaway for users: use the tools to understand risk and value, not to expect short-term price calls.

**In the app:** Stock Analysis > Evidence notes · **Code:** `research/README.md, research/results/`

<sub>id `evidence-summary` · search tags: research, study, evidence, backtest, accuracy, accurate, prediction accuracy, track record, win rate, does it work, how accurate, reliable, edge, proof</sub>

### <a id="evidence-indicators"></a>Evidence: technical indicators and patterns

About 100 indicator states and patterns were tested against the index. After false-discovery control (q = 0.1), only 1 passed at 2 weeks and 9 at 6 months, and most of those are warning signs rather than buy signals.

- Passed at 2 weeks: Double top (M).
- Passed at 6 months: Evening star, a new 20-day low, Descending triangle breakdown, Flat-base breakdown, Bear flag breakdown, Spinning top after a rise, RSI climbing back above 30, price below its 200-day average, a new 55-day low.
- Textbook mean-reversion readings (RSI below 30, price below the lower Bollinger Band) did not reliably bounce versus the index; overbought, strong stocks tended to keep doing slightly better over 6 months.
- The app shows a direction only when a state passed this control and the market/period cells agree; everything else reads "no reliable edge".

**In the app:** Stock Analysis > Indicator table and Patterns · **Code:** `src/lib/horizonModel.js (EVIDENCE, FDR_PASS), research/study3.mjs`

<sub>id `evidence-indicators` · search tags: indicator evidence, pattern evidence, false discovery, fdr, benjamini hochberg, which indicators work, rsi works, macd works</sub>

### <a id="evidence-outlook"></a>Evidence: the 2-week and 6-month outlook model

The outlook composite was tuned on Oct 2019 – Jun 2023 and tested later. Out of sample its rank correlation with the next 10 days was 0.005 (HK) and 0.024 (US); for 120 days 0.107 and 0.131. Walk-forward refits show much weaker numbers.

- Universe: 60 Hang Seng and 40 US large caps; tuned Oct 2019 – Jun 2023, tested Jul 2023 – Nov 2026; snapshot snapshot-2026-11-25.
- Walk-forward (refit every 6 months from 2021): 10-day IC 0.005 HK, 0.007 US; 120-day IC 0.013 HK, 0.03 US.
- Ranking stocks each month by the outlook did not work: top-minus-bottom 20% over 6 months was -6.68 points (HK) and -4.67 (US).
- Over 6 months, stocks the composite rated weakest actually did best, so the app follows the measured direction instead of the intended one.

**In the app:** Stock Analysis > Outlook · **Code:** `src/lib/horizonModel.js (STUDY3, CROSS_SECTION), research/walkforward.mjs, research/crosssection.mjs`

<sub>id `evidence-outlook` · search tags: outlook evidence, composite, information coefficient, ic, walk-forward, out of sample, quintile</sub>

### <a id="evidence-ranking"></a>Evidence: ranking stocks (relative strength, momentum, timing)

Each month the stocks of one market were ranked by a score and the top 20% compared with the bottom 20%. Over 6 months only relative strength in Hong Kong stood out: +8.21 points versus the index (IC 0.149, t = 2.4).

- Relative strength: HK +8.21 points (t 2.4); US -2.98 (t -0.7).
- Timing score: HK -4.91 (t -1.5); US -3.6 (t -1.2), so no ranking edge.
- Short-term outlook, 1-month hold: HK -0.73, US -0.78.
- A t-statistic of about 2 or more is the usual bar for "probably not luck"; only HK relative strength clears it.

**In the app:** Stock Analysis > trade plan · **Code:** `research/crosssection.mjs, research/results/crosssection.md`

<sub>id `evidence-ranking` · search tags: cross-section, ranking evidence, momentum evidence, relative strength evidence, timing evidence, factor</sub>

### <a id="evidence-forecast"></a>Evidence: price projections versus a random walk

20-day projections were scored against "the price will not change". Theil's U was 1.02 in Hong Kong and 1.05 in the US (above 1 = worse than no change). The old straight-line Holt projection scored 4.924 and 1.726.

- Forecasts tested: 4912 (HK) and 3400 (US) from 2019.
- Direction right: 50.1% (HK), 50.4% (US), essentially a coin flip.
- The 95% range contained the outcome 94% (HK) and 92.7% (US) of the time, so the ranges are honest even though the centre line is not informative.

**In the app:** Stock Analysis > projection · **Code:** `research/forecast.mjs (FORECAST_TEST)`

<sub>id `evidence-forecast` · search tags: forecast evidence, random walk, theil u, holt, projection accuracy, price target accuracy</sub>

### <a id="evidence-volatility"></a>Evidence: volatility forecasts

GARCH(1,1) beat the flat one-year volatility estimate in both markets and at both horizons (about 4–13% lower error), while keeping 95% ranges close to 95% coverage. EWMA was not better over 6 months.

- HK: error ratio versus flat 0.962 (10 days) and 0.965 (120 days).
- US: 0.897 (10 days) and 0.869 (120 days).
- This is why ranges, stops and targets in the app are sized with GARCH.

**In the app:** Stock Analysis > ranges and trade plan · **Code:** `research/volatility.mjs, research/results/volatility.md`

<sub>id `evidence-volatility` · search tags: volatility evidence, garch evidence, qlike, risk forecast accuracy</sub>

### <a id="evidence-trade-plan"></a>Evidence: trade-plan odds calibration

Past trade plans were replayed from 2019. The raw short-term plans said about 37% would reach the target first; about 30% did. The app now corrects stated odds with this history.

- Short-term (10-day) plans after 2023: raw stated 36.8%, corrected 28.3%, actual 31.5%.
- Roughly a third of plans hit neither target nor stop within the horizon.
- Long-term (120-day) plans are not corrected: the correction did not help on later data.
- Average result per short-term plan was about 0.1–0.3% before costs, smaller than the costs of trading in Hong Kong.

**In the app:** Stock Analysis > trade plan odds · **Code:** `research/calibration.mjs, src/lib/horizonModel.js (PLAN_CALIB)`

<sub>id `evidence-trade-plan` · search tags: calibration, brier, plan odds, target probability, stop probability, win rate</sub>

### <a id="evidence-biases"></a>Research pitfalls A.F.A. corrects for

Backtests flatter results unless they guard against look-ahead bias, survivorship bias, overlapping returns, testing many ideas at once and tuning on the test period. A.F.A.'s studies address each one.

- Look-ahead: every signal uses only data known on that day; walk-forward refits use only outcomes already known.
- Overlap: daily samples of 10 or 120-day returns overlap, so t-statistics use Newey–West corrections.
- Multiple testing: about 100 states were tested, so Benjamini–Hochberg false-discovery control is applied.
- Market moves: returns are measured against the Hang Seng Index or S&P 500, so a rising market does not look like skill.
- Survivorship: the universe is today's large caps, which flatters momentum, so effects are shrunk by 25%.
- Reproducibility: the price snapshot and scripts are committed in research/ and can be re-run.

**Code:** `research/README.md`

<sub>id `evidence-biases` · search tags: bias, survivorship, look-ahead, overfitting, data snooping, multiple testing, overlap, newey west, backtest pitfalls</sub>

### <a id="evidence-price-action"></a>Do the trading-book methods work? A.F.A.'s test

A.F.A. coded the three books' methods and tested them on 60 HK + 40 US large caps (Oct 2019 – Nov 2026), measured against the index with a strict multiple-testing check. Only one signal passed: a 55-day breakout on high volume (6-month horizon). The book setups as a whole lost money after costs.

- Breakout on volume (Hale): +0.23% vs the index after 2 weeks, +4.94% after 6 months (hit rate +4.9 points).
- 3MS bullish reversal at a key zone (Miller): +0.61% vs the index after 2 weeks, +0.99% after 6 months (hit rate +4.6 points).
- Bullish order block retest (ICT): -0.14% vs the index after 2 weeks, +1.1% after 6 months (hit rate +0.2 points).
- Sweep of equal lows (ICT): -0.47% vs the index after 2 weeks, -1.73% after 6 months (hit rate -2.8 points).
- ICT liquidity-sweep longs: 2708 trades, won 21.5% (break-even before costs: 20.1%), average -0.165R after costs (t -3.46).
- Miller 3MS longs at key zones: 59 trades, won 28.8% (break-even before costs: 26.5%), average +0.085R after costs (t 0.33).
- ICT order block / gap longs: 144 trades, won 26.4% (break-even before costs: 26.2%), average -0.124R after costs (t -0.84).
- All book setups, long: 2939 trades, -0.151R each on average after costs.
- Reading: the methods are a useful way to describe a chart (where the zones and swings are), but they are not a proven edge on daily large-cap stocks. Treat setups as ideas to study, never as signals to follow blindly.

_Source: Frank Miller, "Secrets on Reversal Trading"; "ICT Trading Bible", Part 1; Brian Hale, "The Only Technical Analysis Book You Will Ever Need"_

**In the app:** Stock Analysis > Price action (evidence under each setup and signal) · **Code:** `research/price_action.mjs, research/results/price-action.md`

<sub>id `evidence-price-action` · search tags: price action, does price action work, does ict work, ict smart money, is ict profitable, do trading books work, book methods, ict work, smart money work, 3ms work, order block work, liquidity sweep work, backtest, trading book evidence</sub>

## Personal finance (20)

- [Why habits matter more than knowledge](#habits-not-knowledge)
- [Budgeting: the 50/30/20 rule](#budget-50-30-20)
- [Emergency fund](#emergency-fund)
- [Housing costs and rent burden](#housing-cost)
- [Credit cards: pay in full, every month](#credit-cards)
- [Buy now, pay later (BNPL)](#bnpl)
- [Personal loans and virtual-bank loans](#personal-loans)
- [Paying off debt: avalanche versus snowball](#debt-payoff)
- [Compound growth and time](#compound-interest)
- [Setting and tracking a savings goal](#goal-planning)
- [Risk profile and asset allocation](#risk-profile)
- [Diversification, index funds and ETFs](#diversification)
- [Deposits, government bonds and money-market funds](#deposits-bonds)
- [Inflation and real returns](#inflation)
- [Insurance basics](#insurance-basics)
- [MPF (Mandatory Provident Fund)](#mpf)
- [TVC and tax-deductible retirement savings](#tvc-tax-deduction)
- [Hong Kong salaries tax](#hk-salaries-tax)
- [Investment scams and hype](#scams-and-hype)
- [Financial health score and the five pillars](#financial-health-score)

### <a id="habits-not-knowledge"></a>Why habits matter more than knowledge

Most young adults already know the theory; the gap is in habits. In Hong Kong, 81% of young adults show high basic financial knowledge, yet only 16% of young working adults keep a regular budget and about a quarter fail to pay their full credit-card balance at least once a year (IFEC, 2024).

- Research from the IFEC and OECD favours timely, personalised prompts over static reading material.
- A.F.A. turns this into weekly budget limits, alerts on unusual spending, a ranked action plan and chat nudges based on the user's own numbers.
- Small automatic habits (paying yourself first, auto-repay cards in full) beat willpower.

<sub>id `habits-not-knowledge` · search tags: habit, behaviour, nudge, financial literacy, ifec, oecd, why afa</sub>

### <a id="budget-50-30-20"></a>Budgeting: the 50/30/20 rule

Split take-home pay into about 50% needs (rent, food, transport, bills), 30% wants (dining, shopping, travel) and at least 20% savings and debt repayment. A.F.A. classifies each spending category as a need or a want and scores you against these targets.

- Savings rate = (income − spending) ÷ income. 20% is a solid benchmark; 10% is a minimum.
- In a high-rent city, needs can exceed 50%; then cutting wants and raising income matter more.
- A weekly spending limit is easier to follow than a monthly one, because you can correct course before the month ends.
- Pay yourself first: move savings out on payday, then spend what is left.

**In the app:** Dashboard (weekly budget), Analytics (spending pillar), Settings (budget profile) · **Code:** `src/lib/insights.js (NEEDS, WANTS, buildInsights)`

<sub>id `budget-50-30-20` · search tags: budget, budgeting, 50/30/20, needs, wants, savings rate, spending plan, how much should i save</sub>

### <a id="emergency-fund"></a>Emergency fund

Keep 3 months of essential spending in easy-to-reach cash, or 6 months with dependants or irregular income, before investing in anything volatile.

- Essentials are needs only: rent, food, transport, bills, insurance and minimum debt payments.
- Keep it in a savings account or time deposit, not in stocks or crypto.
- A.F.A.'s "Safety net" pillar measures how many months you have against your target.

**In the app:** Analytics > Safety net · **Code:** `src/lib/insights.js`

<sub>id `emergency-fund` · search tags: emergency fund, rainy day, safety net, buffer, cash reserve, job loss</sub>

### <a id="housing-cost"></a>Housing costs and rent burden

A common rule of thumb is to keep housing at or below 30% of income. A.F.A. adds health-score points when rent is at most 35% of income and flags anything higher.

- Hong Kong has one of the world's least affordable housing markets, so many young adults share, live with family or accept a higher share for a while.
- Saving for a down payment is a long goal: the Wealth Planner shows how monthly saving and returns change the timeline.
- Include management fees, rates and utilities when comparing options.

**In the app:** Dashboard (health score), Wealth Planner

<sub>id `housing-cost` · search tags: rent, housing, flat, mortgage, rent burden, affordability, property, down payment</sub>

### <a id="credit-cards"></a>Credit cards: pay in full, every month

Credit cards are free only if you pay the full statement balance by the due date. Carrying a balance typically costs over 30% a year in Hong Kong, and paying only the minimum can take years to clear.

- Set up an automatic full-balance payment from your bank account.
- Interest is usually charged from the transaction date on all new spending once you carry a balance.
- Cash advances charge a fee and interest from day one.
- Late or missed payments harm your credit report (TransUnion in Hong Kong), which affects future loan and mortgage rates.
- Use Debt Health to see how long a balance takes to clear and what an extra monthly amount saves.

**In the app:** Debt Health

<sub>id `credit-cards` · search tags: credit card, card, apr, minimum payment, interest, revolving, statement balance, cash advance, credit score, tu</sub>

### <a id="bnpl"></a>Buy now, pay later (BNPL)

BNPL splits a purchase into instalments, often interest-free if every payment is on time. The risk is stacking several plans, late fees and spending more than planned because each payment looks small.

- Treat each instalment as committed spending in your budget, not as free money.
- Count all active plans together; record them as debts so A.F.A. can include them.
- Missed payments can bring fees and, with some providers, credit-report records.
- If you could not afford the item outright, BNPL usually makes it riskier, not cheaper.

**In the app:** Debt Health (add as a debt)

<sub>id `bnpl` · search tags: bnpl, buy now pay later, instalment, installment, split payment, pay later</sub>

### <a id="personal-loans"></a>Personal loans and virtual-bank loans

Virtual banks and finance companies make borrowing fast, but compare the APR (the all-in yearly cost), not the monthly flat rate. A flat rate of 0.3% a month is roughly 6–7% APR, not 3.6%.

- Hong Kong lenders must show the APR; use it to compare offers.
- Debt consolidation (one cheaper loan to repay card debt) only helps if you stop adding new card debt.
- Borrow for things that hold value or raise income, not for everyday spending.

**In the app:** Debt Health

<sub>id `personal-loans` · search tags: personal loan, virtual bank, loan, apr, tax loan, debt consolidation, balance transfer</sub>

### <a id="debt-payoff"></a>Paying off debt: avalanche versus snowball

Avalanche pays the highest-APR debt first and costs the least interest. Snowball pays the smallest balance first for quick wins. Both pay the minimum on everything else; any extra goes to the target debt.

- Debts above about 10% APR cost more than long-run stock returns, so paying them off is a guaranteed "return".
- A.F.A. simulates both orders and shows the debt-free date and total interest of each.
- If payments do not cover the interest, the plan is "stuck" and the balance grows: raise the payment first.
- Debt-to-income above about 36% is a warning sign.

**In the app:** Debt Health · **Code:** `src/App.jsx (simulateDebtPayoff)`

<sub>id `debt-payoff` · search tags: debt, avalanche, snowball, payoff, pay off debt, debt free, extra payment, debt to income</sub>

### <a id="compound-interest"></a>Compound growth and time

Returns earn returns, so time matters more than the amount. At 5% a year money doubles in about 14 years (rule of 72: 72 ÷ rate).

- Saving HK$2,000 a month at 5% for 30 years grows to about HK$1.66 million, of which only HK$720,000 is your own money.
- Starting 10 years later roughly halves the result.
- Fees compound too: a 1.5% yearly fee takes a large share of long-run growth.
- The Wealth Planner and goal tracker use monthly compounding.

**In the app:** Wealth Planner · **Code:** `src/lib/insights.js (monthsToTarget, monthlyNeeded)`

<sub>id `compound-interest` · search tags: compound interest, compounding, rule of 72, time value of money, start early, future value</sub>

### <a id="goal-planning"></a>Setting and tracking a savings goal

A good goal has an amount and a date. From those, the monthly saving needed follows; A.F.A. shows progress, the months left at your current pace and what you would need to save to finish on time.

- Use a lower expected return for goals under 5 years, since markets can fall just when you need the money.
- Short goals belong in cash or deposits; long goals can take more investment risk.

**In the app:** Dashboard (goal progress), Wealth Planner · **Code:** `src/lib/insights.js`

<sub>id `goal-planning` · search tags: goal, target, savings goal, on track, how long, timeline, smart goal</sub>

### <a id="risk-profile"></a>Risk profile and asset allocation

Your mix of growth assets (stocks, funds, crypto) and defensive assets (cash, deposits, bonds) matters more than any single pick. A.F.A. targets about 35%, 60% or 80% growth assets for conservative, moderate and aggressive profiles, trimmed as you get older.

- Expected long-run returns used for planning: about 3%, 5% and 7% a year.
- Crypto is capped at 2%, 5% or 10% of investments by profile.
- Rebalance once or twice a year back to your target mix.
- Risk tolerance is how much fall you can sit through without selling, not how much return you want.

**In the app:** Analytics > Investing pillar; Settings > risk tolerance · **Code:** `src/lib/insights.js (RISK_PROFILES)`

<sub>id `risk-profile` · search tags: risk tolerance, risk profile, asset allocation, conservative, moderate, aggressive, stocks bonds, growth assets</sub>

### <a id="diversification"></a>Diversification, index funds and ETFs

Spreading money across many companies, sectors and countries reduces the risk of one bad outcome. Low-cost index funds and ETFs are the simplest way for most beginners.

- A single stock can fall 50% or more even when the market is fine.
- Most professional stock pickers fail to beat their index after fees over long periods.
- Dollar-cost averaging (investing a fixed amount each month) reduces the risk of bad timing and builds the habit.
- A.F.A. flags portfolios where one holding is a large share of the total.

**In the app:** Investments; Analytics > Investing pillar

<sub>id `diversification` · search tags: diversification, etf, index fund, tracker fund, passive investing, concentration, single stock risk, s&p 500, hang seng</sub>

### <a id="deposits-bonds"></a>Deposits, government bonds and money-market funds

Time deposits, money-market funds and government bonds (in Hong Kong, iBond and Silver Bond issues) are low-risk places for short-term savings and emergency funds.

- Deposits in Hong Kong banks are protected up to HK$800,000 per depositor per bank by the Deposit Protection Scheme.
- Bond prices fall when interest rates rise; holding to maturity avoids that loss for high-quality bonds.
- Record them under Investments > Other assets with their rate and maturity date.

**In the app:** Investments > Other assets

<sub>id `deposits-bonds` · search tags: time deposit, fixed deposit, savings account, bond, ibond, silver bond, green bond, money market, interest rate, yield</sub>

### <a id="inflation"></a>Inflation and real returns

Inflation slowly reduces what money buys. Real return = return − inflation, so cash earning 1% during 3% inflation loses purchasing power.

- Long goals should be planned in today's money with a real return, or the target should be raised for inflation.
- Living costs differ a lot between cities; use your own spending history, not a national average.

<sub>id `inflation` · search tags: inflation, cpi, purchasing power, real return, cost of living</sub>

### <a id="insurance-basics"></a>Insurance basics (HK only)

Insurance is for risks you cannot afford to carry yourself: medical bills, losing income, liability. Buy protection first; be careful with savings-type and investment-linked plans, which often have high fees and early-surrender losses.

- In Hong Kong, Voluntary Health Insurance Scheme (VHIS) premiums are tax-deductible up to HK$8,000 per insured person a year.
- Term life insurance is cheap protection if others depend on your income.
- Record the cash value of savings plans under Investments > Other assets.

**In the app:** Investments > Other assets

<sub>id `insurance-basics` · search tags: insurance, medical insurance, vhis, life insurance, savings plan, ilas, protection</sub>

### <a id="mpf"></a>MPF (Mandatory Provident Fund) (HK only)

Hong Kong employees and employers each pay 5% of relevant income into the MPF. Below HK$7,100 a month the employee pays nothing (the employer still does); above HK$30,000 contributions are capped at HK$1,500 each a month. The money is locked until 65.

- Fund choice matters: fees and the stock/bond mix drive long-run results. The Default Investment Strategy (DIS) has capped fees and automatically lowers risk with age.
- With the Employee Choice Arrangement you can move your own past contributions to another provider once a year.
- From 1 May 2025, employers can no longer use employer contributions made after that date to offset severance or long-service payments.
- Consolidating old accounts from past jobs makes them easier to track (eMPF platform).

**In the app:** HK MPF & Tax · **Code:** `src/App.jsx (mpfCalc)`

<sub>id `mpf` · search tags: mpf, mandatory provident fund, retirement, pension, mpf fund choice, default investment strategy, dis, employee choice, offsetting</sub>

### <a id="tvc-tax-deduction"></a>TVC and tax-deductible retirement savings (HK only)

Tax Deductible Voluntary Contributions (TVC) to MPF, together with qualifying deferred annuity premiums, can be deducted from salaries tax up to HK$60,000 a year. The money is locked until 65 like the rest of the MPF.

- The tax saved equals the deduction times your top marginal rate (2% to 17%), so it helps most at higher incomes.
- Mandatory MPF contributions are deductible separately, up to HK$18,000 a year.
- A.F.A. estimates the tax saved by your chosen monthly TVC.

**In the app:** HK MPF & Tax · **Code:** `src/App.jsx (calcHKSalariesTax, mpfCalc)`

<sub>id `tvc-tax-deduction` · search tags: tvc, tax deductible voluntary contributions, qdap, deferred annuity, tax saving, tax deduction</sub>

### <a id="hk-salaries-tax"></a>Hong Kong salaries tax (HK only)

Hong Kong salaries tax is the lower of: progressive rates of 2%, 6%, 10% and 14% on each HK$50,000 band of net chargeable income and 17% above, or the standard rate of 15% on the first HK$5 million of net income (16% above).

- Basic allowance: HK$132,000 for 2025/26, rising to HK$145,000 for 2026/27 (Budget 2026–27). Married person's allowance rises from HK$264,000 to HK$290,000.
- Common deductions: mandatory MPF (up to HK$18,000), TVC and deferred annuities (up to HK$60,000), VHIS premiums, self-education, home-loan interest, domestic rent.
- Provisional tax for next year is charged with this year's bill, so set money aside monthly (tax reserve certificates are one way).
- Figures change with each Budget; check the IRD site for the current year.

**In the app:** HK MPF & Tax · **Code:** `src/App.jsx (calcHKSalariesTax)`

<sub>id `hk-salaries-tax` · search tags: salaries tax, income tax, tax, ird, allowance, progressive rate, standard rate, tax return, provisional tax, tax reserve certificate</sub>

### <a id="scams-and-hype"></a>Investment scams and hype

Guaranteed high returns, pressure to act fast, unlicensed platforms and tips from strangers online are the classic warning signs. Check that a firm is licensed (in Hong Kong, the SFC public register) before sending money.

- Real investments with higher returns always carry higher risk.
- Never move money to an app or wallet someone you met online recommends.
- If you are unsure, pause: a genuine opportunity will still be there tomorrow.

<sub>id `scams-and-hype` · search tags: scam, fraud, ponzi, pump and dump, guaranteed return, finfluencer, too good to be true, romance scam</sub>

### <a id="financial-health-score"></a>Financial health score and the five pillars

A.F.A. sums up your finances in one score and five pillars: Spending, Safety net, Debt, Investing and Goal, each 0–100, plus a ranked list of what to fix first.

- Dashboard health score: starts at 50; +20 for saving at least 20% (+10 for 10%), +20 for rent at or below 35% of income, +10 for investing at least 15%.
- Spending pillar: savings rate, with penalties when wants or housing exceed 30% of income.
- Safety net: emergency-fund months against the 3 or 6-month target.
- Debt: debt-to-income, high-APR debts and whether payments cover the interest.
- Investing: how close your growth-asset share is to your risk profile. Goal: progress towards your target.

**In the app:** Dashboard, Analytics · **Code:** `src/lib/insights.js (buildInsights), src/App.jsx (healthScore)`

<sub>id `financial-health-score` · search tags: health score, financial health, score, pillars, how am i doing, review</sub>

## App features (13)

- [What A.F.A. does](#app-overview)
- [Dashboard](#feature-dashboard)
- [Transactions (Records)](#feature-transactions)
- [Analytics](#feature-analytics)
- [Investments](#feature-investments)
- [Stock Analysis](#feature-stock-analysis)
- [Price action panel (trading-book methods)](#feature-price-action)
- [Simulated (paper) trading](#feature-paper-trading)
- [Wealth Planner](#feature-wealth-planner)
- [Debt Health](#feature-debt-health)
- [HK MPF & Tax](#feature-mpf-tax)
- [A.F.A. AI chat](#feature-ai-chat)
- [Settings: profile, budget and currency](#feature-settings)

### <a id="app-overview"></a>What A.F.A. does

A.F.A. (Automated Financial Assistant) puts budgeting, spending records, investments, debt, retirement and tax tools in one app for young adults, and turns them into personalised nudges and an AI chat advisor.

- Tabs: Dashboard, Transactions (Records), Analytics, Investments, Wealth Planner, Debt Health, HK MPF & Tax, and the A.F.A. AI chat.
- All amounts show in the user's preferred currency, converted with live exchange rates; Hong Kong tax and MPF stay in HK$.
- Data is stored privately in the user's own account.

<sub>id `app-overview` · search tags: afa, a.f.a., app, features, what can you do, help, how to use, tabs</sub>

### <a id="feature-dashboard"></a>Dashboard

The Dashboard shows the health score, this week's spending against the weekly limit, cash flow, net worth and goal progress at a glance.

- Net worth = ledger cash + stocks + other assets − debts, converted into the home currency.
- The weekly limit comes from the budget profile in Settings.

**In the app:** Dashboard

<sub>id `feature-dashboard` · search tags: dashboard, home, overview, balance, cash flow, net worth, weekly budget</sub>

### <a id="feature-transactions"></a>Transactions (Records)

Transactions is the spending and income ledger. Add records by hand, set repeating items (rent, salary, subscriptions) or let an Apple Pay shortcut log each tap automatically.

- Each record has a date, category, amount and account (bank, cash, Octopus, card).
- Repeating rules write a transaction on each due date.
- Everything else in the app (budget, health score, advice) is built from these records.

**In the app:** Transactions

<sub>id `feature-transactions` · search tags: transactions, records, ledger, add expense, add income, recurring, repeating, apple pay, categories, accounts</sub>

### <a id="feature-analytics"></a>Analytics

Analytics scores five pillars (Spending, Safety net, Debt, Investing, Goal), ranks recommendations by priority and flags unusual purchases and spending habits.

- Unusual purchase: more than 1.8 standard deviations above the average expense (and above a minimum amount).
- Habits: categories with 4 or more purchases, and the share of spending on weekends.
- The AI chat uses the same ranked plan, so advice matches this page.

**In the app:** Analytics · **Code:** `src/lib/insights.js, src/App.jsx (anomalyAnalysis)`

<sub>id `feature-analytics` · search tags: analytics, report, audit, anomaly, unusual spending, outlier, weekend spending, action plan, recommendations, pillars</sub>

### <a id="feature-investments"></a>Investments

Investments has four views: your real holdings (HK and US stocks plus other assets such as crypto, bonds, deposits, gold, property, insurance and MPF), Stock Analysis, market News, and Simulated Trading.

- Stock prices update live; crypto prices come from CoinGecko.
- News stories about your holdings are tagged.

**In the app:** Investments

<sub>id `feature-investments` · search tags: investments, portfolio, holdings, stocks, other assets, crypto, bonds, gold, property, news</sub>

### <a id="feature-stock-analysis"></a>Stock Analysis

Stock Analysis looks up any Hong Kong or US stock and shows the chart, 20+ indicators with what each historically led to, chart and candle patterns, fair-value models, a 2-week and 6-month outlook, and a trade plan with odds.

- Every signal is labelled with the evidence from A.F.A.'s research, including "no reliable edge" where that is the honest answer.
- Company figures come from a nightly data update and can be edited.
- For education, not a recommendation to trade.

**In the app:** Investments > Stock Analysis · **Code:** `src/components/StockAnalysis.jsx`

<sub>id `feature-stock-analysis` · search tags: stock analysis, analyse a stock, analyze, indicators, valuation, outlook, trade plan, patterns, chart</sub>

### <a id="feature-price-action"></a>Price action panel (trading-book methods)

A card in Stock Analysis that reads the chart the way the three trading books do: daily and weekly structure, where price sits in its range (premium, discount, OTE), the Miller 3MS stage, key support and resistance zones, ICT order blocks, fair value gaps and liquidity, and any book setup that qualifies today with its entry, stop, target and reward to risk.

- Each active signal shows what it led to in A.F.A.'s test (2 weeks and 6 months, versus the index).
- Only signals that passed the test move the 2-week and 6-month outlook, and only by half weight.
- Setups need at least 1:2 reward to risk. The tested setups lost money after costs on average, which the card says next to each one.

**In the app:** Investments > Stock Analysis > Price action · **Code:** `src/lib/priceAction.js, src/components/StockAnalysis.jsx`

<sub>id `feature-price-action` · search tags: price action panel, price action, market structure, book setup, key zones, order blocks, 3ms stage, weekly trend, range position</sub>

### <a id="feature-paper-trading"></a>Simulated (paper) trading

Simulated Trading lets users practise buying and selling at live prices with virtual cash (HK$100,000 to HK$1,000,000), including real trading costs, without touching real money.

- Tracks cash, holdings, realised profit and loss and up to 300 past trades.
- A safe way to learn how fees, spreads and volatility feel before investing real money.

**In the app:** Investments > Simulated Trading · **Code:** `src/components/PaperTrading.jsx`

<sub>id `feature-paper-trading` · search tags: paper trading, simulated trading, practice, virtual money, demo account, simulation</sub>

### <a id="feature-wealth-planner"></a>Wealth Planner

The Wealth Planner projects how a starting amount plus monthly saving grows at a chosen return over a number of years, to show the power of compounding and test scenarios.

- Inputs: starting amount, monthly saving, yearly return and years.
- Try a lower return for short goals and remember inflation.

**In the app:** Wealth Planner

<sub>id `feature-wealth-planner` · search tags: wealth planner, simulator, compound, projection, scenario, retirement plan, future value</sub>

### <a id="feature-debt-health"></a>Debt Health

Debt Health lists each debt with its balance, APR and minimum payment, and simulates the avalanche or snowball order with any extra monthly payment to show the debt-free date and total interest.

- Shows the alternative strategy for comparison.
- Warns when payments do not cover the interest.

**In the app:** Debt Health · **Code:** `src/App.jsx (simulateDebtPayoff)`

<sub>id `feature-debt-health` · search tags: debt health, debt planner, credit card, loan, avalanche, snowball, debt free date, interest</sub>

### <a id="feature-mpf-tax"></a>HK MPF & Tax (HK only)

HK MPF & Tax calculates mandatory MPF contributions from monthly income, the TVC tax deduction and the salaries tax saved, for users in Hong Kong.

- Uses the progressive and standard-rate rules and the HK$60,000 TVC cap.
- Figures are always in HK$.

**In the app:** HK MPF & Tax · **Code:** `src/App.jsx (calcHKSalariesTax, mpfCalc)`

<sub>id `feature-mpf-tax` · search tags: mpf tab, tax tab, tvc calculator, salaries tax calculator, tax saving calculator</sub>

### <a id="feature-ai-chat"></a>A.F.A. AI chat

The AI chat answers questions using the user's own numbers and this knowledge base. If the AI service is unavailable, a built-in engine still answers common questions from the profile.

- Education and general guidance only; it never tells users to buy or sell a specific security.
- The conversation is saved to the user's profile.

**In the app:** A.F.A. AI

<sub>id `feature-ai-chat` · search tags: ai, chat, advisor, assistant, ask, bot</sub>

### <a id="feature-settings"></a>Settings: profile, budget and currency

Settings holds the profile (name, goal, target, risk tolerance, income, dependants), the weekly budget profile and the preferred currency.

- Changing the currency converts every amount in the app with live exchange rates.

**In the app:** Settings

<sub>id `feature-settings` · search tags: settings, profile, currency, preferred currency, budget profile, risk tolerance, goal setting</sub>

## What we learned from the books (22)

- [Miller's three-move reversal (3MS)](#book-miller-3ms)
- [Key support and resistance, and Miller's risk rules](#book-miller-levels-risk)
- [ICT: dealing range, premium, discount and OTE](#book-ict-premium-discount)
- [ICT: order blocks, breakers and fair value gaps](#book-ict-pd-arrays)
- [ICT: liquidity pools, sweeps and market structure shifts](#book-ict-liquidity)
- [Hale: core indicators and how to combine them](#book-hale-indicators)
- [Hale: trendlines, chart patterns and breakouts on volume](#book-hale-trendlines-patterns)
- [Hale: trading styles, trailing stops and the big picture](#book-hale-styles-stops)
- [Hill: six steps to turn a goal into money](#book-hill-six-steps)
- [Hill: the principles behind achievement](#book-hill-principles)
- [Hill: the six basic fears and procrastination](#book-hill-fears)
- [Khoo: seven steps to financial abundance](#book-khoo-seven-steps)
- [Khoo: nine habits of self-made millionaires](#book-khoo-habits)
- [Khoo: how wealthy are you? The four levels of wealth](#book-khoo-wealth-levels)
- [Khoo: frugality, tracking and getting out of debt](#book-khoo-cash-flow)
- [Khoo: the four money baskets](#book-khoo-baskets)
- [Khoo: eight criteria for buying a great business at a great price](#book-khoo-stock-criteria)
- [The personal financial planning process](#book-planning-process)
- [Planning each life area: protection, education, retirement and estate](#book-planning-areas)
- [How digital banks build saving habits](#book-wealth-code-features)
- [Four kinds of (non-)investors and how to help each](#book-wealth-code-archetypes)
- [Ways an app can offer wealth building](#book-wealth-code-strategies)

### <a id="book-miller-3ms"></a>Miller's three-move reversal (3MS)

A trend only reverses after three moves: price fails to make a new extreme, then closes through the last swing point (the neckline), then pulls back and holds above (or below) that broken level. Enter on the third move, not on the first sign of weakness.

- Minimum trend: at least one higher high and two higher lows (mirror for a downtrend). Without it there is nothing to reverse.
- Move 1: the market fails to make a new high (or low). Move 2: a close through the neckline, the swing that created the last extreme. Move 3: a retest that holds the broken neckline.
- Best at a key support or resistance zone that has been touched several times, ideally one visible on the weekly chart.
- Stop beyond the extreme; first target at the next key zone. Miller wants at least 1:3 reward to risk.
- Candles (pin bars, engulfing bars) are confirmation at the zone, not signals on their own.

_Source: Frank Miller, "Secrets on Reversal Trading"_

**In the app:** Stock Analysis > Price action (3MS stage tile and "Book setup today") · **Code:** `src/lib/priceAction.js (msBull/msBear states, reversal3ms setup)`

<sub>id `book-miller-3ms` · search tags: 3ms, three move, reversal, reversal trading, frank miller, trend reversal, neckline, higher low, lower high, double bottom, double top</sub>

### <a id="book-miller-levels-risk"></a>Key support and resistance, and Miller's risk rules

Draw zones, not lines: areas where price turned several times. Trade only from key zones, size every position so a stop costs at most 2% of the account, risk no more than 6% of the account in a month, and take only trades with at least three times as much upside as risk.

- A zone gets stronger with each clean touch and with higher-timeframe agreement (weekly beats daily).
- Old resistance that breaks often becomes support, and the other way round.
- Position size = (account × 2%) ÷ (entry − stop). The stop decides the size, not the other way round.
- With 1:3 trades you can be wrong two times out of three and still roughly break even before costs.
- Quote: "never risk more than 2%" (Frank Miller, "Secrets on Reversal Trading").

_Source: Frank Miller, "Secrets on Reversal Trading"_

**Idea for A.F.A.:** Paper trading could suggest a position size from the 2% rule and block trades below 1:2 reward to risk.

**In the app:** Stock Analysis > Price action (key zones list) · **Code:** `src/lib/priceAction.js (zones, extremeAtKey)`

<sub>id `book-miller-levels-risk` · search tags: support, resistance, key level, key zone, supply, demand, risk management, 2% rule, position size, reward to risk, risk reward, money management</sub>

### <a id="book-ict-premium-discount"></a>ICT: dealing range, premium, discount and OTE

Take the latest swing range. Above its midpoint (equilibrium) price is at a premium, below it at a discount. ICT buys in discount and sells in premium, with the best entries in the "optimal trade entry" zone, a 62% to 79% retracement of the last leg.

- Work top-down: monthly and weekly charts set the direction, the daily chart sets the range, a lower timeframe times the entry.
- In an uptrend, wait for a pullback into discount; in a downtrend, a rally into premium.
- The book describes price as moving between pools of liquidity driven by large ("smart money") traders.
- It notes a "quarterly shift" roughly every 3 to 4 months, when markets often reverse or pause, so the bigger picture should be reviewed each quarter.

_Source: "ICT Trading Bible", Part 1_

**In the app:** Stock Analysis > Price action (range position tile, OTE band) · **Code:** `src/lib/priceAction.js (range, pd, oteLong/oteShort)`

<sub>id `book-ict-premium-discount` · search tags: ict, inner circle trader, premium, discount, dealing range, ote, optimal trade entry, equilibrium, fibonacci, top down, smart money</sub>

### <a id="book-ict-pd-arrays"></a>ICT: order blocks, breakers and fair value gaps

An order block is the last opposite-colour candle before a strong move that breaks structure; price often returns to it. A fair value gap is a three-candle gap where the middle candle moved so fast that the first and third do not overlap. Both are treated as zones where price may react on a retest.

- Bullish order block: the last down candle before a displacement up through a swing high. Bearish: the mirror.
- Breaker block: an order block that failed and was broken; it often flips role. Mitigation block: a similar zone after a failed swing.
- Liquidity void: a long one-sided run with little trading, which price often comes back to fill.
- A.F.A. codes a gap as at least 0.25 ATR and an order block as a displacement body of at least 1 ATR.

_Source: "ICT Trading Bible", Part 1_

**In the app:** Stock Analysis > Price action (order blocks and gaps list) · **Code:** `src/lib/priceAction.js (fvgs, orderBlocks)`

<sub>id `book-ict-pd-arrays` · search tags: order block, breaker block, mitigation block, fair value gap, fvg, imbalance, liquidity void, displacement, pd array</sub>

### <a id="book-ict-liquidity"></a>ICT: liquidity pools, sweeps and market structure shifts

Stops collect above old highs and below old lows, especially equal highs or lows. ICT expects price to run those stops ("sweep liquidity") and then reverse; the reversal is confirmed by a market structure shift, a close through the last minor swing in the new direction. A failed breakout of this kind is called turtle soup.

- Double tops and bottoms are read as liquidity targets rather than as reliable reversal patterns.
- Entry after the sweep and the shift, stop beyond the sweep, target the opposite liquidity pool.
- The book's arithmetic: with 3:1 trades, winning only 30% of the time still leaves a profit (3 wins × 3R minus 7 losses = +2R per 10 trades, before costs).

_Source: "ICT Trading Bible", Part 1_

**In the app:** Stock Analysis > Price action (liquidity above and below) · **Code:** `src/lib/priceAction.js (sweepLow/sweepHigh, mssBull/mssBear, sweep setup)`

<sub>id `book-ict-liquidity` · search tags: liquidity, liquidity pool, liquidity sweep, stop hunt, stop run, equal highs, equal lows, turtle soup, market structure shift, mss, break of structure, bos</sub>

### <a id="book-hale-indicators"></a>Hale: core indicators and how to combine them

Use a few indicators that measure different things (trend, momentum, volume) and act only when they agree. Moving averages define trend, RSI and stochastics measure momentum, Bollinger Bands measure volatility, and volume confirms whether a move has participation.

- Volume RSI applies the RSI formula to up-volume versus down-volume; crossing 50 suggests buyers or sellers taking control.
- Divergence (price makes a new high, momentum does not) is a warning, not a trade on its own.
- Indicators lag; they describe what has happened. Price structure comes first.
- Quote: "the trend is your friend" (popular saying, discussed by Brian Hale, "The Only Technical Analysis Book You Will Ever Need").

_Source: Brian Hale, "The Only Technical Analysis Book You Will Ever Need"_

**In the app:** Stock Analysis > Indicators & patterns; Price action (volume RSI) · **Code:** `src/lib/indicators.js; src/lib/priceAction.js (volumeRsi)`

<sub>id `book-hale-indicators` · search tags: brian hale, technical analysis, indicator, moving average, rsi, macd, bollinger, stochastic, volume rsi, on balance volume, confluence</sub>

### <a id="book-hale-trendlines-patterns"></a>Hale: trendlines, chart patterns and breakouts on volume

A trendline joins at least two swing lows (or highs); a close through it signals the trend may be weakening. Classic patterns (head and shoulders, triangles, flags, cup and handle) are most useful when the breakout comes on clearly higher volume.

- A.F.A. tests a 55-day high or low broken on at least 1.5 times average volume.
- Measured-move targets: the pattern's height projected from the breakout point.
- False breakouts are common; wait for a close, and use a stop back inside the pattern.

_Source: Brian Hale, "The Only Technical Analysis Book You Will Ever Need"_

**In the app:** Stock Analysis > Price action (active signals: trendline break, breakout on volume) · **Code:** `src/lib/priceAction.js (trendlineBreakUp/Down, breakoutVolUp, breakdownVolDown)`

<sub>id `book-hale-trendlines-patterns` · search tags: trendline, trend line, chart pattern, breakout, breakdown, head and shoulders, triangle, flag, cup and handle, channel, volume breakout</sub>

### <a id="book-hale-styles-stops"></a>Hale: trading styles, trailing stops and the big picture

Pick a style that fits your time: day trading (minutes to hours), swing trading (days to weeks) or position trading (months). Protect every trade with a stop and trail it behind new swing points as the trade works. Watch the macro backdrop: an inverted yield curve preceded the 2008 recession.

- Cut losses quickly and let winners run; a trailing stop does both mechanically.
- Longer styles need fewer decisions and pay less in costs, which matters for small accounts.
- Keep a journal of every trade to learn which setups actually work for you.

_Source: Brian Hale, "The Only Technical Analysis Book You Will Ever Need"_

**Idea for A.F.A.:** Paper trading could add a trailing-stop order type and a trade journal with win rate by setup.

<sub>id `book-hale-styles-stops` · search tags: trading style, day trading, swing trading, position trading, trailing stop, stop loss, cut losses, yield curve, inverted yield curve, recession</sub>

### <a id="book-hill-six-steps"></a>Hill: six steps to turn a goal into money

Hill's method for any money goal: (1) fix the exact amount, (2) decide what you will give in return, (3) set a definite date, (4) make a plan and start at once, (5) write it all in one short statement, (6) read that statement aloud twice a day, morning and night.

- Vague wishes ("plenty of money") do not work; the amount and the date must be exact.
- Start the plan now, whether or not you feel ready.
- Quote: "Fix in your mind the exact amount of money you desire." (Napoleon Hill, "Think and Grow Rich" (workbook edition, Fotinos and Gold)).

_Source: Napoleon Hill, "Think and Grow Rich" (workbook edition, Fotinos and Gold)_

**Idea for A.F.A.:** Goal set-up could ask for amount, date and "what I will do", save it as a one-line goal statement, and show it in the morning and evening nudge.

<sub>id `book-hill-six-steps` · search tags: think and grow rich, napoleon hill, desire, definite goal, goal setting, six steps, written goal, affirmation, burning desire</sub>

### <a id="book-hill-principles"></a>Hill: the principles behind achievement

Hill's thirteen steps run from desire through faith, autosuggestion (repeating your goal with feeling), specialised knowledge, imagination, organised planning, decision, persistence and the "Master Mind" (a small group that supports your plan), to the subconscious mind, the brain and the "sixth sense".

- Specialised knowledge only pays when it is organised into a plan and used.
- Decide quickly and change your mind slowly; most failures decide slowly and change often.
- Persistence is a habit you can build: a definite goal, a plan, a mind closed to discouragement, and supportive friends.
- The Master Mind: two or more people working in harmony towards a definite purpose.

_Source: Napoleon Hill, "Think and Grow Rich" (workbook edition, Fotinos and Gold)_

**Idea for A.F.A.:** An accountability buddy or small savings circle (shared goal progress) is a modern Master Mind.

<sub>id `book-hill-principles` · search tags: think and grow rich, faith, autosuggestion, auto-suggestion, specialized knowledge, imagination, organized planning, decision, persistence, master mind, mastermind, subconscious</sub>

### <a id="book-hill-fears"></a>Hill: the six basic fears and procrastination

Hill names six fears that hold people back: poverty, criticism, ill health, loss of love, old age and death. The fear of poverty shows up as indifference, indecision, doubt, worry, over-caution and procrastination, and he treats it as a state of mind you can change.

- Procrastination, the opposite of decision, is the common enemy he asks the reader to beat first.
- The workbook asks you to list your own symptoms and replace each with a specific action.

_Source: Napoleon Hill, "Think and Grow Rich" (workbook edition, Fotinos and Gold)_

**Idea for A.F.A.:** When a user keeps postponing a planned step (no savings transfer this month), the chat could name the pattern gently and offer one small action.

<sub>id `book-hill-fears` · search tags: fear, six fears, fear of poverty, procrastination, indecision, doubt, money mindset, self sabotage</sub>

### <a id="book-khoo-seven-steps"></a>Khoo: seven steps to financial abundance

Khoo's formula: (1) a millionaire mindset, (2) clear financial goals, (3) a written financial plan, (4) massively increase income, (5) manage money and cut expenses, (6) grow money through investing and compounding, (7) protect it with insurance and legal structures.

- Income and spending are both levers; most people only think about one.
- Raising income: create more value, ask for the raise, build a side business or online income.
- Protection comes last in the list but is required before the plan is complete.

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** The action plan could be grouped under these seven steps so users see which step they are on.

<sub>id `book-khoo-seven-steps` · search tags: adam khoo, self-made millionaire, seven steps, financial plan, wealth plan, millionaire mindset, increase income</sub>

### <a id="book-khoo-habits"></a>Khoo: nine habits of self-made millionaires

The nine habits: always exceed expectations, be proactive, take 100% responsibility, delay gratification, do what you love, act with integrity, be fully committed, turn failure into learning, and respect money.

- Delayed gratification is the money habit at the centre: invest first, spend what is left.
- He contrasts the poor habit "spend > invest" with the rich habit "invest > spend".

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** A habit tracker could reward streaks such as "invested before spending" or "no impulse buys this week".

<sub>id `book-khoo-habits` · search tags: adam khoo, habits, millionaire habits, delayed gratification, responsibility, proactive, integrity, commitment, failure</sub>

### <a id="book-khoo-wealth-levels"></a>Khoo: how wealthy are you? The four levels of wealth

Khoo measures wealth in time: liquid assets ÷ (monthly expenses − passive income) = how many months you could live without working. Level 1, stability: 6 months of expenses in cash plus life and hospital cover. Level 2, security: passive income covers basic expenses. Level 3, freedom: it covers your current lifestyle. Level 4, abundance: it covers your dream lifestyle.

- Liquid assets exclude your home, car and compulsory retirement funds (CPF, 401k, MPF).
- Passive income: dividends, interest, rent, royalties, business profit that continues without your work.
- Each level has its own target number and date; work out the monthly saving needed to reach it.

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** A "wealth in months" metric and a four-level ladder on the dashboard, each level with a target and a projected date.

<sub>id `book-khoo-wealth-levels` · search tags: adam khoo, level of wealth, four levels, financial stability, financial security, financial freedom, financial abundance, passive income, runway, months of freedom</sub>

### <a id="book-khoo-cash-flow"></a>Khoo: frugality, tracking and getting out of debt

Self-made millionaires live well below their means. Unmanaged, spending rises to match income. Track every dollar daily (about 15 minutes), review a monthly income statement, cut 20–30% of spending that adds little to your life, avoid consumer debt, and pay credit cards in full every month.

- Three debt steps: no new consumer debt apart from home and transport; pay cards in full; put an extra 10% of income towards loan principal.
- Avoid debt above about 6% interest; card and overdraft debt at 2% a month is 24% a year.
- Used properly (paid in full), cards give an interest-free period, rewards and an automatic spending record.
- Quote: "If you cannot save ten cents out of a dollar, you will not save $100,000 out of a million." (Adam Khoo, "Secrets of Self-Made Millionaires").

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** A lifestyle-inflation alert when spending grows faster than income, and a "15 minutes a day" review streak.

<sub>id `book-khoo-cash-flow` · search tags: adam khoo, frugal, live below your means, track expenses, expense tracking, consumer debt, credit card debt, minimum payment, cut expenses, lifestyle inflation</sub>

### <a id="book-khoo-baskets"></a>Khoo: the four money baskets

Save 15–20% of income and split it into four baskets: security (cash, deposits, insurance, extra loan repayment), growth (index funds and good mutual funds), high growth (a portfolio of 10–12 carefully chosen stocks) and luxury (for enjoyment). Fill the security basket with 3–6 months of expenses before investing.

- Younger savers and those with more knowledge can put more into the growth baskets.
- Leave growth money untouched for 5–10 years so compounding can work; hold through market drops.
- His rule: reinvest 80% of investment returns and move 20% of the returns (never the capital) to the luxury basket.
- Caution: the book's target returns (8.6–25% a year) are optimistic; A.F.A.'s own research found no reliable way to pick stocks that beat the index.

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** Savings "pockets" named after the four baskets, with the security basket filled first and the luxury basket funded only from gains.

<sub>id `book-khoo-baskets` · search tags: adam khoo, money baskets, asset allocation, security basket, growth basket, luxury basket, save 15%, savings allocation, reinvest</sub>

### <a id="book-khoo-stock-criteria"></a>Khoo: eight criteria for buying a great business at a great price

Buy a business, not a ticker: (1) consistently rising sales and earnings, (2) a lasting competitive advantage, (3) clear future growth drivers, (4) conservative debt (long-term debt under 3–4 times net profit), (5) return on equity above 15% consistently, (6) low capital spending needed to stay in business, (7) honest, capable management, and (8) a price below intrinsic value.

- Intrinsic value = operating cash flow projected 10 years at its past growth rate, discounted to today, divided by shares.
- If a great company is too expensive, wait for bad news to push the price below value.
- Sell when a criterion breaks for good or the price far exceeds value, not because of a fixed % gain or loss.
- The market is driven by fear and greed in the short run; decide by criteria, not emotion.

_Source: Adam Khoo, "Secrets of Self-Made Millionaires"_

**Idea for A.F.A.:** Stock Analysis could show this as an 8-point checklist (several items are already computed: growth, ROE, debt, valuation gap).

<sub>id `book-khoo-stock-criteria` · search tags: adam khoo, warren buffett, value investing, stock picking, intrinsic value, economic moat, roe, return on equity, debt to earnings, capex, margin of safety</sub>

### <a id="book-planning-process"></a>The personal financial planning process

A full plan follows set steps: gather data and check financial health, list goals and rank them, project cash flow year by year, then plan each area (protection, retirement, big purchases, education, holidays, tax, investment, debt and housing, estate), and review the plan regularly, for example every six months.

- The case study ranks goals: protection first, then retirement, then the rest in order of date and importance.
- Cash flow is projected for every year until retirement, with income growth, tax and inflation, so you can see the years when money is tight.
- Each goal gets its own cost, date, inflation rate and funding method.

_Source: Personal Financial Planning case study (Malaysia, 2013)_

**Idea for A.F.A.:** A guided "build my plan" wizard that walks through these areas and schedules a six-monthly review reminder.

<sub>id `book-planning-process` · search tags: financial planning, financial plan, write a financial plan, make a financial plan, planning process, goal priority, financial health check, cash flow plan, review, life goals</sub>

### <a id="book-planning-areas"></a>Planning each life area: protection, education, retirement and estate

Each area gets a number. Protection: enough life cover that dependants could live on it, plus medical and critical-illness cover that rises with medical costs. Education: future cost using a higher education inflation (about 6% a year in the case). Retirement: the monthly income wanted, inflated to the retirement year, against what compulsory savings will provide. Estate: a will and nominations so assets pass smoothly.

- Medical costs rise faster than general prices, so cover should be reviewed and increased over time.
- Retirement in the case relies on compulsory savings (Malaysia's EPF, similar to Hong Kong's MPF) plus their dividends.
- Big purchases such as a car are planned with the loan cost, insurance and running costs, not just the price.

_Source: Personal Financial Planning case study (Malaysia, 2013)_

**Idea for A.F.A.:** Education and retirement calculators that use separate inflation rates, and an "insurance gap" check based on income and dependants.

<sub>id `book-planning-areas` · search tags: insurance planning, life insurance, medical insurance, critical illness, education fund, retirement planning, epf, estate planning, will, car purchase</sub>

### <a id="book-wealth-code-features"></a>How digital banks build saving habits

Neobanks turn saving into an automatic habit: round-ups move spare change from each card payment into savings (or investments), "pockets" ring-fence money for named goals, and save-on-payday rules move money before it can be spent. Discovery Bank's Vitality Money scores five controllable behaviours, such as having enough savings, managing short-term debt and planning for retirement, and rewards improvement.

- Examples in the e-book include N26 and Chime round-ups, Revolut Pockets and Acorns, which invests the round-ups.
- The point is to move customers from spending, to saving, to investing, inside the same app.

_Source: Synpulse, "Cracking the Wealth Code"_

**Idea for A.F.A.:** Round-up savings, goal pockets and a save-on-payday rule; A.F.A.'s financial health score already mirrors the "behaviour score" idea and could reward month-on-month improvement.

<sub>id `book-wealth-code-features` · search tags: neobank, digital bank, virtual bank, round up, round-ups, savings pockets, goal pockets, automatic saving, save when paid, financial health score, vitality money</sub>

### <a id="book-wealth-code-archetypes"></a>Four kinds of (non-)investors and how to help each

Customers sit on two axes, knowledge and willingness to invest. Informed non-investors (know a lot, choose not to) need low-risk products. Uninformed non-investors need education and small first steps. Uninformed but willing customers need simple tools and guidance and are the easiest to help. Informed, willing investors need a better product and service than they already use.

- Signals of readiness: steady saving and an emergency fund, idle cash, use of budgeting tools and calculators, reading educational content, and responses to tips.
- Life events such as marriage or buying a home change goals and readiness.

_Source: Synpulse, "Cracking the Wealth Code"_

**Idea for A.F.A.:** Place each user on this grid from data A.F.A. already has (savings rate, emergency fund, quiz or chat activity) and tailor what the chat suggests next.

<sub>id `book-wealth-code-archetypes` · search tags: investor type, archetype, investment readiness, willingness to invest, financial knowledge, segment, nudges, first investment</sub>

### <a id="book-wealth-code-strategies"></a>Ways an app can offer wealth building

Three strategies: offer wealth products inside the app, build integrated journeys from saving to investing, and use education plus behavioural nudges (such as reminders to review a portfolio). Five business models: robo-advice, fund-based savings, a fund supermarket, trading-led apps and crypto.

- Education works best when it is short, personal and tied to the user's own behaviour.
- Reminders to rebalance or review keep long-term investors on track.

_Source: Synpulse, "Cracking the Wealth Code"_

**Idea for A.F.A.:** A.F.A. fits the "education plus nudges" strategy: link each nudge to a short knowledge entry and a next step (save, pay down, invest).

<sub>id `book-wealth-code-strategies` · search tags: wealth management, robo advisor, robo-advisor, fund supermarket, micro investing, investment journey, financial education, behavioural nudge</sub>

## Ideas for A.F.A. from the books

_Not built yet. Each links to the entry it comes from._

- **Key support and resistance, and Miller's risk rules:** Paper trading could suggest a position size from the 2% rule and block trades below 1:2 reward to risk. ([entry](#book-miller-levels-risk))
- **Hale: trading styles, trailing stops and the big picture:** Paper trading could add a trailing-stop order type and a trade journal with win rate by setup. ([entry](#book-hale-styles-stops))
- **Hill: six steps to turn a goal into money:** Goal set-up could ask for amount, date and "what I will do", save it as a one-line goal statement, and show it in the morning and evening nudge. ([entry](#book-hill-six-steps))
- **Hill: the principles behind achievement:** An accountability buddy or small savings circle (shared goal progress) is a modern Master Mind. ([entry](#book-hill-principles))
- **Hill: the six basic fears and procrastination:** When a user keeps postponing a planned step (no savings transfer this month), the chat could name the pattern gently and offer one small action. ([entry](#book-hill-fears))
- **Khoo: seven steps to financial abundance:** The action plan could be grouped under these seven steps so users see which step they are on. ([entry](#book-khoo-seven-steps))
- **Khoo: nine habits of self-made millionaires:** A habit tracker could reward streaks such as "invested before spending" or "no impulse buys this week". ([entry](#book-khoo-habits))
- **Khoo: how wealthy are you? The four levels of wealth:** A "wealth in months" metric and a four-level ladder on the dashboard, each level with a target and a projected date. ([entry](#book-khoo-wealth-levels))
- **Khoo: frugality, tracking and getting out of debt:** A lifestyle-inflation alert when spending grows faster than income, and a "15 minutes a day" review streak. ([entry](#book-khoo-cash-flow))
- **Khoo: the four money baskets:** Savings "pockets" named after the four baskets, with the security basket filled first and the luxury basket funded only from gains. ([entry](#book-khoo-baskets))
- **Khoo: eight criteria for buying a great business at a great price:** Stock Analysis could show this as an 8-point checklist (several items are already computed: growth, ROE, debt, valuation gap). ([entry](#book-khoo-stock-criteria))
- **The personal financial planning process:** A guided "build my plan" wizard that walks through these areas and schedules a six-monthly review reminder. ([entry](#book-planning-process))
- **Planning each life area: protection, education, retirement and estate:** Education and retirement calculators that use separate inflation rates, and an "insurance gap" check based on income and dependants. ([entry](#book-planning-areas))
- **How digital banks build saving habits:** Round-up savings, goal pockets and a save-on-payday rule; A.F.A.'s financial health score already mirrors the "behaviour score" idea and could reward month-on-month improvement. ([entry](#book-wealth-code-features))
- **Four kinds of (non-)investors and how to help each:** Place each user on this grid from data A.F.A. already has (savings rate, emergency fund, quiz or chat activity) and tailor what the chat suggests next. ([entry](#book-wealth-code-archetypes))
- **Ways an app can offer wealth building:** A.F.A. fits the "education plus nudges" strategy: link each nudge to a short knowledge entry and a next step (save, pay down, invest). ([entry](#book-wealth-code-strategies))
