// Real screenshots of the app (sample account), used across the website.
import overview from '../assets/app/overview.jpg';
import cashflow from '../assets/app/cashflow.jpg';
import expenses from '../assets/app/expenses.jpg';
import stocks from '../assets/app/stocks.jpg';
import diversity from '../assets/app/diversity.jpg';
import payoff from '../assets/app/payoff.jpg';
import planner from '../assets/app/planner.jpg';
import plan from '../assets/app/plan.jpg';
import txns from '../assets/app/txns.jpg';

export const SHOT = { overview, cashflow, expenses, stocks, diversity, payoff, planner, plan, txns };

// The four areas of the app, each with one real screen (home page tour, overview cards).
export const AREAS = [
  { value: 'everyday', label: 'Everyday', title: 'Manage your money.', text: 'Record, review and act on your monthly finances.', shot: 'cashflow', alt: 'Cash flow chart in A.F.A.', address: 'afa/app · Dashboard' },
  { value: 'investing', label: 'Investing', title: 'Research, track and practise.', text: 'Stocks, crypto and every other asset you own, with analysis you can check.', shot: 'stocks', alt: 'Net worth and holdings in A.F.A.', address: 'afa/app · Investments' },
  { value: 'planning', label: 'Planning', title: 'Plan ahead.', text: 'Long-term wealth, debt, retirement savings and tax.', shot: 'planner', alt: 'Wealth planner in A.F.A.', address: 'afa/app · Plan' },
  { value: 'assistant', label: 'Assistant', title: 'Guidance from A.F.A. AI.', text: 'Ask questions and get a plan, with the reasons shown.', shot: 'plan', alt: 'Personal action plan in A.F.A.', address: 'afa/app · Advisor' },
];

// The screens shown with each feature group on the Features page.
export const GROUP_SHOTS = {
  Everyday: [['cashflow', 'Cash flow chart'], ['expenses', 'Expenses per category']],
  Investing: [['stocks', 'Net worth and holdings'], ['diversity', 'Portfolio diversity']],
  Planning: [['payoff', 'Debt payoff plan'], ['planner', 'Wealth planner']],
  Assistant: [['plan', 'Personal action plan']],
};
