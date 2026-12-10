// Knowledge base: what each part of the A.F.A. app does, so the assistant can point users to the right place.
// Tab ids match activeTab in src/App.jsx. Keep this file in step when a tab is added or renamed.

export const APP_FEATURES = [
  {
    id: 'app-overview', category: 'feature', title: 'What A.F.A. does',
    tags: ['afa', 'a.f.a.', 'app', 'features', 'what can you do', 'help', 'how to use', 'tabs'],
    summary: 'A.F.A. (Automated Financial Assistant) puts budgeting, spending records, investments, debt, retirement and tax tools in one app for young adults, and turns them into personalised nudges and an AI chat advisor.',
    detail: [
      'Tabs: Dashboard, Transactions (Records), Analytics, Investments, Wealth Planner, Debt Health, HK MPF & Tax, and the A.F.A. AI chat.',
      'All amounts show in the user\'s preferred currency, converted with live exchange rates; Hong Kong tax and MPF stay in HK$.',
      'Data is stored privately in the user\'s own account.'
    ]
  },
  {
    id: 'feature-dashboard', category: 'feature', title: 'Dashboard', tab: 'dashboard',
    tags: ['dashboard', 'home', 'overview', 'balance', 'cash flow', 'net worth', 'weekly budget'],
    summary: 'The Dashboard shows the health score, this week\'s spending against the weekly limit, cash flow, net worth and goal progress at a glance.',
    detail: ['Net worth = ledger cash + stocks + other assets − debts, converted into the home currency.', 'The weekly limit comes from the budget profile in Settings.'],
    inApp: 'Dashboard'
  },
  {
    id: 'feature-transactions', category: 'feature', title: 'Transactions (Records)', tab: 'ledger',
    tags: ['transactions', 'records', 'ledger', 'add expense', 'add income', 'recurring', 'repeating', 'apple pay', 'categories', 'accounts'],
    summary: 'Transactions is the spending and income ledger. Add records by hand, set repeating items (rent, salary, subscriptions) or let an Apple Pay shortcut log each tap automatically.',
    detail: ['Each record has a date, category, amount and account (bank, cash, Octopus, card).', 'Repeating rules write a transaction on each due date.', 'Everything else in the app (budget, health score, advice) is built from these records.'],
    inApp: 'Transactions'
  },
  {
    id: 'feature-analytics', category: 'feature', title: 'Analytics', tab: 'report',
    tags: ['analytics', 'report', 'audit', 'anomaly', 'unusual spending', 'outlier', 'weekend spending', 'action plan', 'recommendations', 'pillars'],
    summary: 'Analytics scores five pillars (Spending, Safety net, Debt, Investing, Goal), ranks recommendations by priority and flags unusual purchases and spending habits.',
    detail: ['Unusual purchase: more than 1.8 standard deviations above the average expense (and above a minimum amount).', 'Habits: categories with 4 or more purchases, and the share of spending on weekends.', 'The AI chat uses the same ranked plan, so advice matches this page.'],
    inApp: 'Analytics',
    code: 'src/lib/insights.js, src/App.jsx (anomalyAnalysis)'
  },
  {
    id: 'feature-investments', category: 'feature', title: 'Investments', tab: 'portfolio',
    tags: ['investments', 'portfolio', 'holdings', 'stocks', 'other assets', 'crypto', 'bonds', 'gold', 'property', 'news'],
    summary: 'Investments has four views: your real holdings (HK and US stocks plus other assets such as crypto, bonds, deposits, gold, property, insurance and MPF), Stock Analysis, market News, and Simulated Trading.',
    detail: ['Stock prices update live; crypto prices come from CoinGecko.', 'News stories about your holdings are tagged.'],
    inApp: 'Investments'
  },
  {
    id: 'feature-stock-analysis', category: 'feature', title: 'Stock Analysis', tab: 'portfolio',
    tags: ['stock analysis', 'analyse a stock', 'analyze', 'indicators', 'valuation', 'outlook', 'trade plan', 'patterns', 'chart'],
    summary: 'Stock Analysis looks up any Hong Kong or US stock and shows the chart, 20+ indicators with what each historically led to, chart and candle patterns, fair-value models, a 2-week and 6-month outlook, and a trade plan with odds.',
    detail: ['Every signal is labelled with the evidence from A.F.A.\'s research, including "no reliable edge" where that is the honest answer.', 'Company figures come from a nightly data update and can be edited.', 'For education, not a recommendation to trade.'],
    inApp: 'Investments > Stock Analysis',
    code: 'src/components/StockAnalysis.jsx'
  },
  {
    id: 'feature-price-action', category: 'feature', title: 'Price action panel (trading-book methods)', tab: 'portfolio',
    tags: ['price action panel', 'price action', 'market structure', 'book setup', 'key zones', 'order blocks', '3ms stage', 'weekly trend', 'range position'],
    summary: 'A card in Stock Analysis that reads the chart the way the three trading books do: daily and weekly structure, where price sits in its range (premium, discount, OTE), the Miller 3MS stage, key support and resistance zones, ICT order blocks, fair value gaps and liquidity, and any book setup that qualifies today with its entry, stop, target and reward to risk.',
    detail: [
      'Each active signal shows what it led to in A.F.A.\'s test (2 weeks and 6 months, versus the index).',
      'Only signals that passed the test move the 2-week and 6-month outlook, and only by half weight.',
      'Setups need at least 1:2 reward to risk. The tested setups lost money after costs on average, which the card says next to each one.'
    ],
    inApp: 'Investments > Stock Analysis > Price action',
    code: 'src/lib/priceAction.js, src/components/StockAnalysis.jsx'
  },
  {
    id: 'feature-paper-trading', category: 'feature', title: 'Simulated (paper) trading', tab: 'portfolio',
    tags: ['paper trading', 'simulated trading', 'practice', 'virtual money', 'demo account', 'simulation'],
    summary: 'Simulated Trading lets users practise buying and selling at live prices with virtual cash (HK$100,000 to HK$1,000,000), including real trading costs, without touching real money.',
    detail: ['Tracks cash, holdings, realised profit and loss and up to 300 past trades.', 'A safe way to learn how fees, spreads and volatility feel before investing real money.'],
    inApp: 'Investments > Simulated Trading',
    code: 'src/components/PaperTrading.jsx'
  },
  {
    id: 'feature-wealth-planner', category: 'feature', title: 'Wealth Planner', tab: 'simulator',
    tags: ['wealth planner', 'simulator', 'compound', 'projection', 'scenario', 'retirement plan', 'future value'],
    summary: 'The Wealth Planner projects how a starting amount plus monthly saving grows at a chosen return over a number of years, to show the power of compounding and test scenarios.',
    detail: ['Inputs: starting amount, monthly saving, yearly return and years.', 'Try a lower return for short goals and remember inflation.'],
    inApp: 'Wealth Planner'
  },
  {
    id: 'feature-debt-health', category: 'feature', title: 'Debt Health', tab: 'debt',
    tags: ['debt health', 'debt planner', 'credit card', 'loan', 'avalanche', 'snowball', 'debt free date', 'interest'],
    summary: 'Debt Health lists each debt with its balance, APR and minimum payment, and simulates the avalanche or snowball order with any extra monthly payment to show the debt-free date and total interest.',
    detail: ['Shows the alternative strategy for comparison.', 'Warns when payments do not cover the interest.'],
    inApp: 'Debt Health',
    code: 'src/App.jsx (simulateDebtPayoff)'
  },
  {
    id: 'feature-mpf-tax', category: 'feature', title: 'HK MPF & Tax', tab: 'mpf', region: 'HK',
    tags: ['mpf tab', 'tax tab', 'tvc calculator', 'salaries tax calculator', 'tax saving calculator'],
    summary: 'HK MPF & Tax calculates mandatory MPF contributions from monthly income, the TVC tax deduction and the salaries tax saved, for users in Hong Kong.',
    detail: ['Uses the progressive and standard-rate rules and the HK$60,000 TVC cap.', 'Figures are always in HK$.'],
    inApp: 'HK MPF & Tax',
    code: 'src/App.jsx (calcHKSalariesTax, mpfCalc)'
  },
  {
    id: 'feature-ai-chat', category: 'feature', title: 'A.F.A. AI chat', tab: 'advisor',
    tags: ['ai', 'chat', 'advisor', 'assistant', 'ask', 'bot'],
    summary: 'The AI chat answers questions using the user\'s own numbers and this knowledge base. If the AI service is unavailable, a built-in engine still answers common questions from the profile.',
    detail: ['Education and general guidance only; it never tells users to buy or sell a specific security.', 'The conversation is saved to the user\'s profile.'],
    inApp: 'A.F.A. AI'
  },
  {
    id: 'feature-settings', category: 'feature', title: 'Settings: profile, budget and currency',
    tags: ['settings', 'profile', 'currency', 'preferred currency', 'budget profile', 'risk tolerance', 'goal setting'],
    summary: 'Settings holds the profile (name, goal, target, risk tolerance, income, dependants), the weekly budget profile and the preferred currency.',
    detail: ['Changing the currency converts every amount in the app with live exchange rates.'],
    inApp: 'Settings'
  }
];
