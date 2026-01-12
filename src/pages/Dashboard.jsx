import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, CreditCard, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { format } from 'date-fns';

const StatCard = ({ label, amount, icon: Icon, trend, type }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={clsx("p-3 rounded-xl",
                type === 'net_worth' ? "bg-indigo-50 text-indigo-600" :
                    type === 'income' ? "bg-green-50 text-green-600" :
                        "bg-red-50 text-red-600"
            )}>
                <Icon size={24} />
            </div>
            {trend && <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-lg">{trend}</span>}
        </div>
        <div>
            <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
            <h3 className="text-2xl font-bold text-slate-900">₹{amount.toLocaleString()}</h3>
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/dashboard/stats');
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    // Placeholder data for chart until backend supports history
    const data = [
        { name: 'Jan', value: 4000 },
        { name: 'Feb', value: 3000 },
        { name: 'Mar', value: 5000 },
        { name: 'Apr', value: 2780 },
        { name: 'May', value: 1890 },
        { name: 'Jun', value: 2390 },
        { name: 'Jul', value: 3490 },
    ];

    if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Overview of your financial health</p>
                </div>
                <Link to="/transactions" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">
                    + Add Transaction
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    label="Net Worth"
                    amount={stats?.net_worth || 0}
                    icon={Wallet}
                    type="net_worth"
                    trend="+2.4%"
                />
                <StatCard
                    label="Monthly Income"
                    amount={stats?.monthly_income || 0}
                    icon={TrendingUp}
                    type="income"
                    trend="+1.2%"
                />
                <StatCard
                    label="Monthly Expense"
                    amount={stats?.monthly_expense || 0}
                    icon={TrendingDown}
                    type="expense"
                    trend="-5.0%"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Income vs Expense Trend</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900">Recent Activity</h3>
                        <Link to="/transactions" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="space-y-6">
                        {stats?.recent_transactions?.length === 0 ? (
                            <p className="text-sm text-slate-500 text-center py-4">No recent activity</p>
                        ) : (
                            stats?.recent_transactions?.map((txn) => (
                                <div key={txn.id} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className={clsx("p-2 rounded-full",
                                            txn.type === 'INCOME' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-600"
                                        )}>
                                            {txn.type === 'INCOME' ? <TrendingUp size={16} /> : <CreditCard size={16} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{txn.description}</p>
                                            <p className="text-xs text-slate-500">{format(new Date(txn.date), 'MMM dd')}</p>
                                        </div>
                                    </div>
                                    <span className={clsx(
                                        "text-sm font-semibold",
                                        txn.type === 'INCOME' ? 'text-green-600' : 'text-slate-900'
                                    )}>
                                        {txn.type === 'EXPENSE' ? '-' : '+'}₹{txn.amount.toLocaleString()}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
