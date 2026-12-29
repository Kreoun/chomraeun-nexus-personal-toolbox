import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  WalletCards,
  Plus,
  TrendingUp,
  TrendingDown,
  Download,
  Upload,
  DollarSign,
  Trash2,
  PieChart as PieChartIcon,
  Search,
  Activity,
  BarChart3,
  Calendar,
  Target,
  Pencil,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  BarChart,
  Bar,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Transaction, BudgetLimit } from '../../../types';
import { storageService } from '../../../services/storage';

interface FinanceModuleProps {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onImportTransactions: (txs: Transaction[]) => void;
}

const SAVINGS_GOAL_STORAGE_KEY = 'nexus_finance_savings_goal_v1';

export const FinanceModule: React.FC<FinanceModuleProps> = ({
  transactions,
  budgets,
  onAddTransaction,
  onDeleteTransaction,
  onImportTransactions,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Savings Goal State (persisted in localStorage)
  const [savingsGoal, setSavingsGoal] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(SAVINGS_GOAL_STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return 5000;
  });
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState<string>(String(savingsGoal));

  useEffect(() => {
    try {
      localStorage.setItem(SAVINGS_GOAL_STORAGE_KEY, String(savingsGoal));
    } catch {
      // ignore storage errors
    }
  }, [savingsGoal]);

  // New Transaction Form
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txCategory, setTxCategory] = useState('Housing & Utilities');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [txDesc, setTxDesc] = useState('');
  const [txAccount, setTxAccount] = useState('Checking');

  // Current Month Key (YYYY-MM)
  const currentMonthKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const [summaryMonth, setSummaryMonth] = useState<string>(currentMonthKey);

  const availableMonths = useMemo(() => {
    const months = new Set<string>([currentMonthKey]);
    transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        months.add(t.date.slice(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions, currentMonthKey]);

  const formatMonthLabel = (monthKey: string) => {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) {
      return monthKey;
    }
    return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  // Current Month Financial Summary Calculations
  const monthlySummary = useMemo(() => {
    const monthTxs = transactions.filter((t) => t.date.startsWith(summaryMonth));
    const incomeTxs = monthTxs.filter((t) => t.type === 'income');
    const expenseTxs = monthTxs.filter((t) => t.type === 'expense');

    const income = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
    const expenses = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
    const net = income - expenses;
    const rate = income > 0 ? Math.round((net / income) * 100) : 0;

    return {
      income,
      expenses,
      netSavings: net,
      savingsRate: rate,
      txCount: monthTxs.length,
      incomeCount: incomeTxs.length,
      expenseCount: expenseTxs.length,
      chartData: [
        { name: 'Total Income', amount: income, fill: '#10b981' },
        { name: 'Total Expenses', amount: expenses, fill: '#f43f5e' },
        {
          name: 'Net Savings',
          amount: net,
          fill: net >= 0 ? '#38bdf8' : '#f59e0b',
        },
      ],
    };
  }, [transactions, summaryMonth]);

  // KPI Calculations (Overall Ledger)
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Savings Goal Calculations
  const goalProgressRaw = savingsGoal > 0 ? (netSavings / savingsGoal) * 100 : 0;
  const goalProgressClamped = Math.min(100, Math.max(0, Math.round(goalProgressRaw)));
  const remainingToGoal = Math.max(0, savingsGoal - netSavings);
  const surplusBeyondGoal = Math.max(0, netSavings - savingsGoal);
  const isGoalReached = savingsGoal > 0 && netSavings >= savingsGoal;

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(goalInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setSavingsGoal(parsed);
    setIsEditingGoal(false);
  };

  // Category expense aggregation for budgets
  const expensesByCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  // Category colors for pie chart
  const PIE_COLORS = [
    '#10b981', // emerald
    '#38bdf8', // sky
    '#818cf8', // indigo
    '#f59e0b', // amber
    '#ec4899', // pink
    '#a855f7', // purple
    '#14b8a6', // teal
    '#f43f5e', // rose
  ];

  // Spending breakdown for Pie Chart
  const pieData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  // Transaction trend over time for Line Chart
  const trendData = useMemo(() => {
    const dateMap: Record<string, { date: string; displayDate: string; income: number; expense: number }> = {};
    const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));

    sorted.forEach((t) => {
      if (!dateMap[t.date]) {
        dateMap[t.date] = {
          date: t.date,
          displayDate: t.date.slice(5), // MM-DD
          income: 0,
          expense: 0,
        };
      }
      if (t.type === 'income') {
        dateMap[t.date].income += t.amount;
      } else {
        dateMap[t.date].expense += t.amount;
      }
    });

    return Object.values(dateMap);
  }, [transactions]);

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(txAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddTransaction({
      type: txType,
      category: txCategory,
      amount: parsedAmount,
      currency: 'USD',
      date: txDate,
      description: txDesc.trim() || 'General Entry',
      account: txAccount,
    });

    setTxAmount('');
    setTxDesc('');
    setShowAddModal(false);
  };

  // Export functions
  const handleExportCSV = () => {
    const headers = ['ID', 'Type', 'Category', 'Amount', 'Currency', 'Date', 'Description', 'Account'];
    const rows = transactions.map((t) => [
      t.id,
      t.type,
      t.category,
      t.amount,
      t.currency,
      t.date,
      t.description,
      t.account || '',
    ]);
    storageService.downloadCSV(
      headers,
      rows,
      `nexus_finance_ledger_${new Date().toISOString().split('T')[0]}.csv`
    );
  };

  const handleExportJSON = () => {
    storageService.downloadJSON(
      transactions,
      `nexus_finance_ledger_${new Date().toISOString().split('T')[0]}.json`
    );
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) onImportTransactions(parsed);
        } else if (file.name.endsWith('.csv')) {
          // Basic CSV Parser
          const lines = text.trim().split('\n');
          const parsedTxs: Transaction[] = [];
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
            if (cols.length >= 7) {
              parsedTxs.push({
                id: cols[0] || `tx-${Date.now()}-${i}`,
                type: cols[1] === 'income' ? 'income' : 'expense',
                category: cols[2] || 'General',
                amount: parseFloat(cols[3]) || 0,
                currency: cols[4] || 'USD',
                date: cols[5] || new Date().toISOString().split('T')[0],
                description: cols[6] || '',
                account: cols[7] || 'Checking',
              });
            }
          }
          if (parsedTxs.length > 0) onImportTransactions(parsedTxs);
        }
      } catch (err: any) {
        alert('Could not parse transaction file: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Filtered transactions
  const filteredTxs = transactions
    .filter((t) => (filterType === 'all' ? true : t.type === filterType))
    .filter(
      (t) =>
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const totalExp = totalExpense > 0 ? totalExpense : 1;
      const pct = Math.round((Number(data.value) / totalExp) * 100);
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg shadow-xl text-xs">
          <div className="font-semibold text-zinc-100">{data.name}</div>
          <div className="text-zinc-400 mt-1 flex items-center gap-2">
            <span className="font-mono text-emerald-400">${Number(data.value).toLocaleString()}</span>
            <span>·</span>
            <span>{pct}% of expenses</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg shadow-xl text-xs space-y-1">
          <div className="font-semibold text-zinc-300 font-mono">Date: {label}</div>
          {payload.map((entry: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2 text-[11px]">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-zinc-400 capitalize">{entry.name}:</span>
              <span className="font-mono font-medium text-zinc-100">
                ${Number(entry.value).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomSummaryTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const entry = payload[0];
      const val = Number(entry.value) || 0;
      const shareOfIncome =
        monthlySummary.income > 0 ? Math.round((Math.abs(val) / monthlySummary.income) * 100) : 0;
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg shadow-xl text-xs space-y-1">
          <div className="font-semibold text-zinc-100">{entry.payload.name}</div>
          <div className="font-mono font-medium" style={{ color: entry.payload.fill }}>
            {val < 0 ? `-$${Math.abs(val).toLocaleString()}` : `$${val.toLocaleString()}`}
          </div>
          {monthlySummary.income > 0 && (
            <div className="text-[10px] text-zinc-400">{shareOfIncome}% of monthly income</div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <WalletCards className="w-5 h-5 text-emerald-400" />
            Financial Record & Wealth Ledger
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Cashflow tracking, budget caps, and multi-account financial telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Log Transaction
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            CSV
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download JSON"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            JSON
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".csv,.json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Import Transactions"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Import
          </button>
        </div>
      </div>

      {/* 4 Financial KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span>Total Inflow</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400">
            +${totalIncome.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">Recorded revenue & retainers</div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span>Total Outflow</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-rose-400">
            -${totalExpense.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">Operating & living overhead</div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span>Net Cashflow</span>
            <DollarSign className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl font-bold font-mono text-zinc-100">
            ${netSavings.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">Retained monthly capital</div>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span>Savings Rate</span>
            <PieChartIcon className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-400">
            {savingsRate}%
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">Target benchmark: &gt;50%</div>
        </div>
      </div>

      {/* Savings Goal Card */}
      <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                Savings Goal
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                  isGoalReached
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : netSavings < 0
                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                    : 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                }`}
              >
                {isGoalReached && <CheckCircle2 className="w-3 h-3" />}
                {isGoalReached ? 'Goal Reached' : netSavings < 0 ? 'Net Deficit' : 'In Progress'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Tracks current net savings dynamically against your target reserve.
            </p>
          </div>

          {isEditingGoal ? (
            <form onSubmit={handleSaveGoal} className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <span className="text-xs font-mono text-zinc-400 absolute left-2.5 top-1.5">$</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  autoFocus
                  aria-label="Target savings amount"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-32 bg-zinc-950 border border-emerald-500/60 rounded-lg pl-6 pr-2.5 py-1 text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Save Target
              </button>
              <button
                type="button"
                onClick={() => {
                  setGoalInput(String(savingsGoal));
                  setIsEditingGoal(false);
                }}
                className="px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setGoalInput(String(savingsGoal));
                setIsEditingGoal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Pencil className="w-3.5 h-3.5 text-emerald-400" />
              Set Target (${savingsGoal.toLocaleString()})
            </button>
          )}
        </div>

        {isEditingGoal && (
          <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
            <span className="text-zinc-500 mr-1">Quick presets:</span>
            {[2500, 5000, 10000, 25000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setGoalInput(String(preset))}
                className={`px-2 py-0.5 rounded border font-mono transition-colors cursor-pointer ${
                  Number(goalInput) === preset
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                ${preset.toLocaleString()}
              </button>
            ))}
          </div>
        )}

        {/* Progress Readout & Bar */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span
                className={`text-lg font-bold font-mono ${
                  isGoalReached
                    ? 'text-emerald-400'
                    : netSavings < 0
                    ? 'text-rose-400'
                    : 'text-zinc-100'
                }`}
              >
                {netSavings < 0
                  ? `-$${Math.abs(netSavings).toLocaleString()}`
                  : `$${netSavings.toLocaleString()}`}
              </span>
              <span className="text-zinc-500 font-mono">
                / ${savingsGoal.toLocaleString()} target
              </span>
            </div>
            <span
              className={`font-mono font-semibold text-xs ${
                isGoalReached
                  ? 'text-emerald-400'
                  : netSavings < 0
                  ? 'text-rose-400'
                  : 'text-sky-400'
              }`}
            >
              {Math.max(0, Math.round(goalProgressRaw))}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Savings goal progress"
            aria-valuenow={goalProgressClamped}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative w-full h-3 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isGoalReached
                  ? 'bg-emerald-400'
                  : goalProgressClamped >= 60
                  ? 'bg-sky-400'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${goalProgressClamped}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-zinc-400 pt-0.5">
            {isGoalReached ? (
              <span className="text-emerald-400">
                Target achieved! +${surplusBeyondGoal.toLocaleString()} surplus above your goal.
              </span>
            ) : (
              <span>
                <span className="font-mono text-zinc-200">${remainingToGoal.toLocaleString()}</span>{' '}
                remaining to reach your target
              </span>
            )}
            <span className="font-mono text-[10px] text-zinc-500">
              Inflow +${totalIncome.toLocaleString()} · Outflow -${totalExpense.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Financial Summary Card (Current Month Income, Expenses & Net Savings) */}
      <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Financial Summary
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {formatMonthLabel(summaryMonth)} cashflow overview · {monthlySummary.txCount}{' '}
              {monthlySummary.txCount === 1 ? 'transaction' : 'transactions'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <select
                aria-label="Financial summary month"
                value={summaryMonth}
                onChange={(e) => setSummaryMonth(e.target.value)}
                className="bg-transparent text-zinc-200 text-xs focus:outline-none cursor-pointer"
              >
                {availableMonths.map((monthKey) => (
                  <option key={monthKey} value={monthKey} className="bg-zinc-900 text-zinc-200">
                    {formatMonthLabel(monthKey)}
                    {monthKey === currentMonthKey ? ' (Current)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                monthlySummary.netSavings >= 0
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              Savings Rate: {monthlySummary.savingsRate}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Monthly Totals Breakdown (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800/90 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Total Income
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">
                  {monthlySummary.incomeCount} inflow {monthlySummary.incomeCount === 1 ? 'entry' : 'entries'}
                </div>
              </div>
              <div className="text-lg font-bold font-mono text-emerald-400">
                +${monthlySummary.income.toLocaleString()}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800/90 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  Total Expenses
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">
                  {monthlySummary.expenseCount} outflow {monthlySummary.expenseCount === 1 ? 'entry' : 'entries'}
                </div>
              </div>
              <div className="text-lg font-bold font-mono text-rose-400">
                -${monthlySummary.expenses.toLocaleString()}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950 border border-zinc-800/90 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      monthlySummary.netSavings >= 0 ? 'bg-sky-400' : 'bg-amber-400'
                    }`}
                  />
                  Net Savings
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">
                  {monthlySummary.netSavings >= 0 ? 'Monthly surplus retained' : 'Monthly net deficit'}
                </div>
              </div>
              <div
                className={`text-lg font-bold font-mono ${
                  monthlySummary.netSavings >= 0 ? 'text-sky-400' : 'text-amber-400'
                }`}
              >
                {monthlySummary.netSavings < 0
                  ? `-$${Math.abs(monthlySummary.netSavings).toLocaleString()}`
                  : `$${monthlySummary.netSavings.toLocaleString()}`}
              </div>
            </div>

            {monthlySummary.txCount === 0 && (
              <div className="p-3 rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 flex items-center justify-between gap-3 text-[11px] text-zinc-400">
                <span>No transactions recorded for {formatMonthLabel(summaryMonth)} yet.</span>
                <button
                  type="button"
                  onClick={() => {
                    setTxDate(`${summaryMonth}-01`);
                    setShowAddModal(true);
                  }}
                  className="px-2.5 py-1 rounded bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-semibold shrink-0 cursor-pointer"
                >
                  + Log Entry
                </button>
              </div>
            )}
          </div>

          {/* Recharts BarChart Visualization (7 cols) */}
          <div className="lg:col-span-7 h-64 w-full bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySummary.chartData}
                margin={{ top: 14, right: 16, left: -8, bottom: 4 }}
              >
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#3f3f46' }}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#3f3f46' }}
                  tickFormatter={(val) =>
                    val < 0 ? `-$${Math.abs(Number(val)).toLocaleString()}` : `$${Number(val).toLocaleString()}`
                  }
                />
                <ReferenceLine y={0} stroke="#52525b" />
                <Tooltip
                  content={<CustomSummaryTooltip />}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={72}>
                  {monthlySummary.chartData.map((entry, idx) => (
                    <Cell key={`summary-cell-${idx}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Budgets Progress Bars */}
      <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-4">
        <h3 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider">
          Monthly Category Budget Caps
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => {
            const spent = expensesByCategory[b.category] || 0;
            const pct = Math.min(100, Math.round((spent / b.monthlyLimit) * 100));
            const isOver = spent > b.monthlyLimit;
            return (
              <div key={b.category} className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-200">{b.category}</span>
                  <span className={`font-mono text-[11px] ${isOver ? 'text-rose-400' : 'text-zinc-400'}`}>
                    ${spent.toLocaleString()} / ${b.monthlyLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOver ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Analytics: Monthly Spending Breakdown (Pie) & Transaction Trend (Line) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Spending Breakdown Pie Chart (5 cols) */}
        <div className="lg:col-span-5 p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <PieChartIcon className="w-3.5 h-3.5 text-emerald-400" />
                Monthly Spending Breakdown
              </h3>
              <span className="text-[11px] font-mono text-zinc-400">
                ${totalExpense.toLocaleString()} total
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mb-4">
              Category expense distribution and capital allocation share.
            </p>

            {pieData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                No expense transactions recorded yet.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                          stroke="#18181b"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Clean metadata list for top categories */}
          {pieData.length > 0 && (
            <div className="mt-4 pt-3 border-t border-zinc-800/80 grid grid-cols-2 gap-2 text-[11px]">
              {pieData.slice(0, 4).map((entry, idx) => {
                const pct = Math.round((entry.value / (totalExpense || 1)) * 100);
                return (
                  <div key={entry.name} className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="text-zinc-300 truncate">{entry.name}</span>
                    <span className="text-zinc-400 font-mono text-[10px] ml-auto">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Transaction Trend Line Graph (7 cols) */}
        <div className="lg:col-span-7 p-5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                Transaction Cashflow Trend
              </h3>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Inflow
                </span>
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  Outflow
                </span>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 mb-4">
              Chronological daily inflow vs outflow movement across accounts.
            </p>

            {trendData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-lg">
                No chronological transactions recorded yet.
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="displayDate"
                      stroke="#71717a"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#3f3f46' }}
                    />
                    <YAxis
                      stroke="#71717a"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#3f3f46' }}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip content={<CustomLineTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="income"
                      name="Inflow"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#10b981' }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense"
                      name="Outflow"
                      stroke="#f43f5e"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#f43f5e' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Historical tracking across {trendData.length} recording dates</span>
            <span className="font-mono text-zinc-400">Net: ${netSavings.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden space-y-3 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 text-xs rounded-md font-medium cursor-pointer ${
                filterType === 'all'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-3 py-1 text-xs rounded-md font-medium cursor-pointer ${
                filterType === 'income'
                  ? 'bg-zinc-800 text-emerald-400'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Income
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-3 py-1 text-xs rounded-md font-medium cursor-pointer ${
                filterType === 'expense'
                  ? 'bg-zinc-800 text-rose-400'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Expenses
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ledger..."
              className="bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Account</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-sans">
              {filteredTxs.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-900/40">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-400">
                    {tx.date}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-zinc-200">
                    {tx.description}
                  </td>
                  <td className="py-2.5 px-3 text-zinc-400">{tx.category}</td>
                  <td className="py-2.5 px-3 text-zinc-500">{tx.account}</td>
                  <td
                    className={`py-2.5 px-3 text-right font-mono font-semibold ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-200'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => onDeleteTransaction(tx.id)}
                      className="text-zinc-600 hover:text-rose-400 p-1 cursor-pointer"
                      title="Delete transaction"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Log Financial Transaction
            </h3>
            <form onSubmit={handleCreateTransaction} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-lg">
                <button
                  type="button"
                  onClick={() => setTxType('expense')}
                  className={`py-1.5 rounded-md font-medium cursor-pointer ${
                    txType === 'expense'
                      ? 'bg-zinc-800 text-rose-400 shadow-sm'
                      : 'text-zinc-400'
                  }`}
                >
                  Expense Outflow
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('income')}
                  className={`py-1.5 rounded-md font-medium cursor-pointer ${
                    txType === 'income'
                      ? 'bg-zinc-800 text-emerald-400 shadow-sm'
                      : 'text-zinc-400'
                  }`}
                >
                  Income Inflow
                </button>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Amount ($ USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 150.00"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Server hosting or Client invoice"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Category</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="Consulting & Engineering">Consulting & Engineering</option>
                    <option value="Royalties & Digital Products">Royalties & Digital Products</option>
                    <option value="Housing & Utilities">Housing & Utilities</option>
                    <option value="Cloud & Tech Infrastructure">Cloud & Tech Infrastructure</option>
                    <option value="Health & Nutrition">Health & Nutrition</option>
                    <option value="Learning & Books">Learning & Books</option>
                    <option value="Transport & Travel">Transport & Travel</option>
                    <option value="General & Discretionary">General & Discretionary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Account</label>
                  <select
                    value={txAccount}
                    onChange={(e) => setTxAccount(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="Checking">Checking</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Savings">Savings</option>
                    <option value="Stripe">Stripe</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Date</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Record Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
