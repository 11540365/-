
import React, { useState, useEffect } from 'react';
import { Transaction, BankAccount } from '../types';
import { getFinancialAdvice } from '../services/geminiService';
import { Brain, Sparkles, RefreshCcw, TrendingUp, TrendingDown } from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

interface ReportsProps {
  transactions: Transaction[];
  accounts: BankAccount[];
}

const COLORS = ['#10b981', '#3b82f6', '#f43f5e', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

const Reports: React.FC<ReportsProps> = ({ transactions, accounts }) => {
  const [advice, setAdvice] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchAdvice = async () => {
    setIsGenerating(true);
    const result = await getFinancialAdvice(transactions, accounts);
    setAdvice(result);
    setIsGenerating(false);
  };

  useEffect(() => {
    if (transactions.length > 0) {
      fetchAdvice();
    }
  }, [transactions.length]);

  // Expenditure by category
  const expenseByCategory = Object.entries(
    transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Cash flow by date
  const cashFlow = transactions.reduce((acc, t) => {
    const existing = acc.find(item => item.date === t.date);
    if (existing) {
      if (t.type === 'INCOME') existing.income += t.amount;
      else existing.expense += t.amount;
    } else {
      acc.push({
        date: t.date,
        income: t.type === 'INCOME' ? t.amount : 0,
        expense: t.type === 'EXPENSE' ? t.amount : 0
      });
    }
    return acc;
  }, [] as { date: string, income: number, expense: number }[])
  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expenditure Pie */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 mb-6">支出比例分析</h3>
          <div className="h-[400px]">
            {expenseByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenseByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 italic">尚無支出數據</div>
            )}
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-1 rounded-3xl shadow-xl shadow-emerald-200/50 h-full">
          <div className="bg-white/95 backdrop-blur-sm rounded-[calc(1.5rem-2px)] p-8 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
                  <Brain size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Gemini AI 理財建議</h3>
              </div>
              <button 
                onClick={fetchAdvice}
                disabled={isGenerating}
                className="text-slate-400 hover:text-emerald-500 transition-colors disabled:opacity-50"
              >
                <RefreshCcw size={20} className={isGenerating ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="flex-1 space-y-4">
              {isGenerating ? (
                <div className="space-y-4">
                  <div className="h-4 bg-slate-100 rounded-full w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-slate-100 rounded-full w-full animate-pulse"></div>
                  <div className="h-4 bg-slate-100 rounded-full w-5/6 animate-pulse"></div>
                  <div className="h-4 bg-slate-100 rounded-full w-2/3 animate-pulse"></div>
                </div>
              ) : (
                <div className="prose prose-emerald max-w-none">
                  {advice ? (
                    <div className="whitespace-pre-wrap text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100 italic">
                      <Sparkles size={20} className="inline-block mr-2 text-amber-400" />
                      {advice}
                    </div>
                  ) : (
                    <p className="text-slate-400 text-center py-20 italic">新增交易後，AI 將在此提供專業建議。</p>
                  )}
                </div>
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold">
                <Sparkles size={16} />
                <span>由 Gemini-3-Flash 提供智能分析</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cash Flow Area Chart */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-8">收支趨勢圖表</h3>
        <div className="h-[300px]">
          {cashFlow.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashFlow}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="income" name="收入" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                <Area type="monotone" dataKey="expense" name="支出" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 italic">尚無趨勢數據</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
