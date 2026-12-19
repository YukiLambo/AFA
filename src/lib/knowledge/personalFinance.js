// Knowledge base: personal-finance concepts A.F.A. builds its advice on.
// General education for young adults, with Hong Kong specifics marked region: 'HK'.
// Tax and MPF figures change with each Budget: check www.ird.gov.hk and www.mpfa.org.hk once a year.

export const FINANCE_CONCEPTS = [
  {
    id: 'habits-not-knowledge', category: 'finance', title: 'Why habits matter more than knowledge',
    tags: ['habit', 'behaviour', 'nudge', 'financial literacy', 'ifec', 'oecd', 'why afa'],
    summary: 'Most young adults already know the theory; the gap is in habits. In Hong Kong, 81% of young adults show high basic financial knowledge, yet only 16% of young working adults keep a regular budget and about a quarter fail to pay their full credit-card balance at least once a year (IFEC, 2024).',
    detail: [
      'Research from the IFEC and OECD favours timely, personalised prompts over static reading material.',
      'A.F.A. turns this into weekly budget limits, alerts on unusual spending, a ranked action plan and chat nudges based on the user\'s own numbers.',
      'Small automatic habits (paying yourself first, auto-repay cards in full) beat willpower.'
    ]
  },
  {
    id: 'budget-50-30-20', category: 'finance', title: 'Budgeting: the 50/30/20 rule',
    tags: ['budget', 'budgeting', '50/30/20', 'needs', 'wants', 'savings rate', 'spending plan', 'how much should i save'],
    summary: 'Split take-home pay into about 50% needs (rent, food, transport, bills), 30% wants (dining, shopping, travel) and at least 20% savings and debt repayment. A.F.A. classifies each spending category as a need or a want and scores you against these targets.',
    detail: [
      'Savings rate = (income − spending) ÷ income. 20% is a solid benchmark; 10% is a minimum.',
      'In a high-rent city, needs can exceed 50%; then cutting wants and raising income matter more.',
      'A weekly spending limit is easier to follow than a monthly one, because you can correct course before the month ends.',
      'Pay yourself first: move savings out on payday, then spend what is left.'
    ],
    inApp: 'Dashboard (weekly budget), Analytics (spending pillar), Settings (budget profile)',
    code: 'src/lib/insights.js (NEEDS, WANTS, buildInsights)'
  },
  {
    id: 'emergency-fund', category: 'finance', title: 'Emergency fund',
    tags: ['emergency fund', 'rainy day', 'safety net', 'buffer', 'cash reserve', 'job loss'],
    summary: 'Keep 3 months of essential spending in easy-to-reach cash, or 6 months with dependants or irregular income, before investing in anything volatile.',
    detail: [
      'Essentials are needs only: rent, food, transport, bills, insurance and minimum debt payments.',
      'Keep it in a savings account or time deposit, not in stocks or crypto.',
      'A.F.A.\'s "Safety net" pillar measures how many months you have against your target.'
    ],
    inApp: 'Analytics > Safety net',
    code: 'src/lib/insights.js'
  },
  {
    id: 'housing-cost', category: 'finance', title: 'Housing costs and rent burden',
    tags: ['rent', 'housing', 'flat', 'mortgage', 'rent burden', 'affordability', 'property', 'down payment'],
    summary: 'A common rule of thumb is to keep housing at or below 30% of income. A.F.A. adds health-score points when rent is at most 35% of income and flags anything higher.',
    detail: [
      'Hong Kong has one of the world\'s least affordable housing markets, so many young adults share, live with family or accept a higher share for a while.',
      'Saving for a down payment is a long goal: the Wealth Planner shows how monthly saving and returns change the timeline.',
      'Include management fees, rates and utilities when comparing options.'
    ],
    inApp: 'Dashboard (health score), Wealth Planner'
  },
  {
    id: 'credit-cards', category: 'finance', title: 'Credit cards: pay in full, every month',
    tags: ['credit card', 'card', 'apr', 'minimum payment', 'interest', 'revolving', 'statement balance', 'cash advance', 'credit score', 'tu'],
    summary: 'Credit cards are free only if you pay the full statement balance by the due date. Carrying a balance typically costs over 30% a year in Hong Kong, and paying only the minimum can take years to clear.',
    detail: [
      'Set up an automatic full-balance payment from your bank account.',
      'Interest is usually charged from the transaction date on all new spending once you carry a balance.',
      'Cash advances charge a fee and interest from day one.',
      'Late or missed payments harm your credit report (TransUnion in Hong Kong), which affects future loan and mortgage rates.',
      'Use Debt Health to see how long a balance takes to clear and what an extra monthly amount saves.'
    ],
    inApp: 'Debt Health'
  },
  {
    id: 'bnpl', category: 'finance', title: 'Buy now, pay later (BNPL)',
    tags: ['bnpl', 'buy now pay later', 'instalment', 'installment', 'split payment', 'pay later'],
    summary: 'BNPL splits a purchase into instalments, often interest-free if every payment is on time. The risk is stacking several plans, late fees and spending more than planned because each payment looks small.',
    detail: [
      'Treat each instalment as committed spending in your budget, not as free money.',
      'Count all active plans together; record them as debts so A.F.A. can include them.',
      'Missed payments can bring fees and, with some providers, credit-report records.',
      'If you could not afford the item outright, BNPL usually makes it riskier, not cheaper.'
    ],
    inApp: 'Debt Health (add as a debt)'
  },
  {
    id: 'personal-loans', category: 'finance', title: 'Personal loans and virtual-bank loans',
    tags: ['personal loan', 'virtual bank', 'loan', 'apr', 'tax loan', 'debt consolidation', 'balance transfer'],
    summary: 'Virtual banks and finance companies make borrowing fast, but compare the APR (the all-in yearly cost), not the monthly flat rate. A flat rate of 0.3% a month is roughly 6–7% APR, not 3.6%.',
    detail: [
      'Hong Kong lenders must show the APR; use it to compare offers.',
      'Debt consolidation (one cheaper loan to repay card debt) only helps if you stop adding new card debt.',
      'Borrow for things that hold value or raise income, not for everyday spending.'
    ],
    inApp: 'Debt Health'
  },
  {
    id: 'debt-payoff', category: 'finance', title: 'Paying off debt: avalanche versus snowball',
    tags: ['debt', 'avalanche', 'snowball', 'payoff', 'pay off debt', 'debt free', 'extra payment', 'debt to income'],
    summary: 'Avalanche pays the highest-APR debt first and costs the least interest. Snowball pays the smallest balance first for quick wins. Both pay the minimum on everything else; any extra goes to the target debt.',
    detail: [
      'Debts above about 10% APR cost more than long-run stock returns, so paying them off is a guaranteed "return".',
      'A.F.A. simulates both orders and shows the debt-free date and total interest of each.',
      'If payments do not cover the interest, the plan is "stuck" and the balance grows: raise the payment first.',
      'Debt-to-income above about 36% is a warning sign.'
    ],
    inApp: 'Debt Health',
    code: 'src/App.jsx (simulateDebtPayoff)'
  },
  {
    id: 'compound-interest', category: 'finance', title: 'Compound growth and time',
    tags: ['compound interest', 'compounding', 'rule of 72', 'time value of money', 'start early', 'future value'],
    summary: 'Returns earn returns, so time matters more than the amount. At 5% a year money doubles in about 14 years (rule of 72: 72 ÷ rate).',
    detail: [
      'Saving HK$2,000 a month at 5% for 30 years grows to about HK$1.66 million, of which only HK$720,000 is your own money.',
      'Starting 10 years later roughly halves the result.',
      'Fees compound too: a 1.5% yearly fee takes a large share of long-run growth.',
      'The Wealth Planner and goal tracker use monthly compounding.'
    ],
    inApp: 'Wealth Planner',
    code: 'src/lib/insights.js (monthsToTarget, monthlyNeeded)'
  },
  {
    id: 'goal-planning', category: 'finance', title: 'Setting and tracking a savings goal',
    tags: ['goal', 'target', 'savings goal', 'on track', 'how long', 'timeline', 'smart goal'],
    summary: 'A good goal has an amount and a date. From those, the monthly saving needed follows; A.F.A. shows progress, the months left at your current pace and what you would need to save to finish on time.',
    detail: [
      'Use a lower expected return for goals under 5 years, since markets can fall just when you need the money.',
      'Short goals belong in cash or deposits; long goals can take more investment risk.'
    ],
    inApp: 'Dashboard (goal progress), Wealth Planner',
    code: 'src/lib/insights.js'
  },
  {
    id: 'risk-profile', category: 'finance', title: 'Risk profile and asset allocation',
    tags: ['risk tolerance', 'risk profile', 'asset allocation', 'conservative', 'moderate', 'aggressive', 'stocks bonds', 'growth assets'],
    summary: 'Your mix of growth assets (stocks, funds, crypto) and defensive assets (cash, deposits, bonds) matters more than any single pick. A.F.A. targets about 35%, 60% or 80% growth assets for conservative, moderate and aggressive profiles, trimmed as you get older.',
    detail: [
      'Expected long-run returns used for planning: about 3%, 5% and 7% a year.',
      'Crypto is capped at 2%, 5% or 10% of investments by profile.',
      'Rebalance once or twice a year back to your target mix.',
      'Risk tolerance is how much fall you can sit through without selling, not how much return you want.'
    ],
    inApp: 'Analytics > Investing pillar; Settings > risk tolerance',
    code: 'src/lib/insights.js (RISK_PROFILES)'
  },
  {
    id: 'diversification', category: 'finance', title: 'Diversification, index funds and ETFs',
    tags: ['diversification', 'etf', 'index fund', 'tracker fund', 'passive investing', 'concentration', 'single stock risk', 's&p 500', 'hang seng'],
    summary: 'Spreading money across many companies, sectors and countries reduces the risk of one bad outcome. Low-cost index funds and ETFs are the simplest way for most beginners.',
    detail: [
      'A single stock can fall 50% or more even when the market is fine.',
      'Most professional stock pickers fail to beat their index after fees over long periods.',
      'Dollar-cost averaging (investing a fixed amount each month) reduces the risk of bad timing and builds the habit.',
      'A.F.A. flags portfolios where one holding is a large share of the total.'
    ],
    inApp: 'Investments; Analytics > Investing pillar'
  },
  {
    id: 'deposits-bonds', category: 'finance', title: 'Deposits, government bonds and money-market funds',
    tags: ['time deposit', 'fixed deposit', 'savings account', 'bond', 'ibond', 'silver bond', 'green bond', 'money market', 'interest rate', 'yield'],
    summary: 'Time deposits, money-market funds and government bonds (in Hong Kong, iBond and Silver Bond issues) are low-risk places for short-term savings and emergency funds.',
    detail: [
      'Deposits in Hong Kong banks are protected up to HK$800,000 per depositor per bank by the Deposit Protection Scheme.',
      'Bond prices fall when interest rates rise; holding to maturity avoids that loss for high-quality bonds.',
      'Record them under Investments > Other assets with their rate and maturity date.'
    ],
    inApp: 'Investments > Other assets'
  },
  {
    id: 'inflation', category: 'finance', title: 'Inflation and real returns',
    tags: ['inflation', 'cpi', 'purchasing power', 'real return', 'cost of living'],
    summary: 'Inflation slowly reduces what money buys. Real return = return − inflation, so cash earning 1% during 3% inflation loses purchasing power.',
    detail: [
      'Long goals should be planned in today\'s money with a real return, or the target should be raised for inflation.',
      'Living costs differ a lot between cities; use your own spending history, not a national average.'
    ]
  },
  {
    id: 'insurance-basics', category: 'finance', title: 'Insurance basics',
    tags: ['insurance', 'medical insurance', 'vhis', 'life insurance', 'savings plan', 'ilas', 'protection'],
    summary: 'Insurance is for risks you cannot afford to carry yourself: medical bills, losing income, liability. Buy protection first; be careful with savings-type and investment-linked plans, which often have high fees and early-surrender losses.',
    detail: [
      'In Hong Kong, Voluntary Health Insurance Scheme (VHIS) premiums are tax-deductible up to HK$8,000 per insured person a year.',
      'Term life insurance is cheap protection if others depend on your income.',
      'Record the cash value of savings plans under Investments > Other assets.'
    ],
    region: 'HK',
    inApp: 'Investments > Other assets'
  },
  {
    id: 'mpf', category: 'finance', title: 'MPF (Mandatory Provident Fund)', region: 'HK',
    tags: ['mpf', 'mandatory provident fund', 'retirement', 'pension', 'mpf fund choice', 'default investment strategy', 'dis', 'employee choice', 'offsetting'],
    summary: 'Hong Kong employees and employers each pay 5% of relevant income into the MPF. Below HK$7,100 a month the employee pays nothing (the employer still does); above HK$30,000 contributions are capped at HK$1,500 each a month. The money is locked until 65.',
    detail: [
      'Fund choice matters: fees and the stock/bond mix drive long-run results. The Default Investment Strategy (DIS) has capped fees and automatically lowers risk with age.',
      'With the Employee Choice Arrangement you can move your own past contributions to another provider once a year.',
      'From 1 May 2025, employers can no longer use employer contributions made after that date to offset severance or long-service payments.',
      'Consolidating old accounts from past jobs makes them easier to track (eMPF platform).'
    ],
    inApp: 'HK MPF & Tax',
    code: 'src/App.jsx (mpfCalc)'
  },
  {
    id: 'tvc-tax-deduction', category: 'finance', title: 'TVC and tax-deductible retirement savings', region: 'HK',
    tags: ['tvc', 'tax deductible voluntary contributions', 'qdap', 'deferred annuity', 'tax saving', 'tax deduction'],
    summary: 'Tax Deductible Voluntary Contributions (TVC) to MPF, together with qualifying deferred annuity premiums, can be deducted from salaries tax up to HK$60,000 a year. The money is locked until 65 like the rest of the MPF.',
    detail: [
      'The tax saved equals the deduction times your top marginal rate (2% to 17%), so it helps most at higher incomes.',
      'Mandatory MPF contributions are deductible separately, up to HK$18,000 a year.',
      'A.F.A. estimates the tax saved by your chosen monthly TVC.'
    ],
    inApp: 'HK MPF & Tax',
    code: 'src/App.jsx (calcHKSalariesTax, mpfCalc)'
  },
  {
    id: 'hk-salaries-tax', category: 'finance', title: 'Hong Kong salaries tax', region: 'HK',
    tags: ['salaries tax', 'income tax', 'tax', 'ird', 'allowance', 'progressive rate', 'standard rate', 'tax return', 'provisional tax', 'tax reserve certificate'],
    summary: 'Hong Kong salaries tax is the lower of: progressive rates of 2%, 6%, 10% and 14% on each HK$50,000 band of net chargeable income and 17% above, or the standard rate of 15% on the first HK$5 million of net income (16% above).',
    detail: [
      'Basic allowance: HK$132,000 for 2025/26, rising to HK$145,000 for 2026/27 (Budget 2026–27). Married person\'s allowance rises from HK$264,000 to HK$290,000.',
      'Common deductions: mandatory MPF (up to HK$18,000), TVC and deferred annuities (up to HK$60,000), VHIS premiums, self-education, home-loan interest, domestic rent.',
      'Provisional tax for next year is charged with this year\'s bill, so set money aside monthly (tax reserve certificates are one way).',
      'Figures change with each Budget; check the IRD site for the current year.'
    ],
    inApp: 'HK MPF & Tax',
    code: 'src/App.jsx (calcHKSalariesTax)'
  },
  {
    id: 'scams-and-hype', category: 'finance', title: 'Investment scams and hype',
    tags: ['scam', 'fraud', 'ponzi', 'pump and dump', 'guaranteed return', 'finfluencer', 'too good to be true', 'romance scam'],
    summary: 'Guaranteed high returns, pressure to act fast, unlicensed platforms and tips from strangers online are the classic warning signs. Check that a firm is licensed (in Hong Kong, the SFC public register) before sending money.',
    detail: [
      'Real investments with higher returns always carry higher risk.',
      'Never move money to an app or wallet someone you met online recommends.',
      'If you are unsure, pause: a genuine opportunity will still be there tomorrow.'
    ]
  },
  {
    id: 'financial-health-score', category: 'finance', title: 'Financial health score and the five pillars',
    tags: ['health score', 'financial health', 'score', 'pillars', 'how am i doing', 'review'],
    summary: 'A.F.A. sums up your finances in one score and five pillars: Spending, Safety net, Debt, Investing and Goal, each 0–100, plus a ranked list of what to fix first.',
    detail: [
      'Dashboard health score: starts at 50; +20 for saving at least 20% (+10 for 10%), +20 for rent at or below 35% of income, +10 for investing at least 15%.',
      'Spending pillar: savings rate, with penalties when wants or housing exceed 30% of income.',
      'Safety net: emergency-fund months against the 3 or 6-month target.',
      'Debt: debt-to-income, high-APR debts and whether payments cover the interest.',
      'Investing: how close your growth-asset share is to your risk profile. Goal: progress towards your target.'
    ],
    inApp: 'Dashboard, Analytics',
    code: 'src/lib/insights.js (buildInsights), src/App.jsx (healthScore)'
  }
];
