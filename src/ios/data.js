// Sample account for the Apple-style app preview (open the app with ?ios). Nothing here is saved.
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };

export const CATEGORY_COLORS = {
  Rent: '#5e5ce6', Dining: '#ff9f0a', Groceries: '#30b37a', Transport: '#0a84ff', Shopping: '#ff375f',
  Subscriptions: '#bf5af2', Coffee: '#a2845e', Utilities: '#64d2ff', Fun: '#ffd60a', Salary: '#17a99a', Freelance: '#17a99a'
};

const spend = [
  ['Dining', 'Lunch with team', 18.4], ['Coffee', 'Blue Bottle', 5.2], ['Groceries', 'Weekly groceries', 62.1],
  ['Transport', 'Metro top-up', 20], ['Subscriptions', 'Music streaming', 10.99], ['Shopping', 'Headphones', 89],
  ['Fun', 'Cinema', 16], ['Dining', 'Dinner out', 42.5], ['Utilities', 'Electricity', 48.3], ['Coffee', 'Coffee', 4.8],
  ['Dining', 'Ramen', 14.2], ['Groceries', 'Fruit & milk', 12.6], ['Transport', 'Taxi home', 17.9]
];

export const transactions = (() => {
  const list = [];
  let id = 0;
  for (let m = 0; m < 3; m++) {
    list.push({ id: `t${id++}`, type: 'income', category: 'Salary', description: 'Salary', amount: 3200, date: ago(m * 30 + 1), account: 'Bank account' });
    list.push({ id: `t${id++}`, type: 'expense', category: 'Rent', description: 'Rent', amount: 1150, date: ago(m * 30 + 2), account: 'Bank account' });
    spend.forEach(([category, description, amount], i) => list.push({
      id: `t${id++}`, type: 'expense', category, description, amount: +(amount * (1 + ((m + i) % 3) * 0.08)).toFixed(2),
      date: ago(m * 30 + ((i * 2.3) | 0)), account: i % 2 ? 'Credit card' : 'Debit card'
    }));
  }
  list.push({ id: `t${id++}`, type: 'income', category: 'Freelance', description: 'Logo design job', amount: 450, date: ago(6), account: 'Bank account' });
  return list.sort((a, b) => b.date.localeCompare(a.date));
})();

export const health = { score: 74, pillars: [
  { id: 'spending', label: 'Spending', value: 82, color: '#17a99a', note: 'You stayed under your weekly limit 3 of the last 4 weeks.' },
  { id: 'safety', label: 'Safety', value: 68, color: '#0a84ff', note: 'Your emergency fund covers 2.1 months. Aim for 3.' },
  { id: 'invest', label: 'Invest', value: 55, color: '#5e5ce6', note: 'You invest 6% of income. 10% would reach your goal 4 years sooner.' }
] };

export const nudges = [
  { title: 'Pay off your credit card first', body: '$1,200 at 22% APR costs about $264 a year. Paying $150 a month clears it by July.', action: 'See plan' },
  { title: 'Dining is 18% above usual', body: 'You have spent $212 on dining this month, against $180 on average.', action: 'Review' }
];

export const holdings = [
  { symbol: 'AAPL', name: 'Apple', shares: 5, price: 231.4, change: 1.2 },
  { symbol: 'MSFT', name: 'Microsoft', shares: 3, price: 447.9, change: -0.6 },
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', shares: 4, price: 541.2, change: 0.4 },
  { symbol: 'BTC', name: 'Bitcoin', shares: 0.02, price: 97250, change: 2.8 }
];

export const money = (n, opts = {}) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: opts.cents === false ? 0 : 2, minimumFractionDigits: opts.cents === false ? 0 : 2 }).format(n);
