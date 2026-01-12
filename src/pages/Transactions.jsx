import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, ArrowUpRight, ArrowDownLeft, ArrowRightLeft, Search, Filter } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [accounts, setAccounts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        amount: '',
        type: 'EXPENSE',
        category: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        account_id: '',
        related_account_id: ''
    });

    useEffect(() => {
        fetchTransactions();
        fetchAccounts();
    }, []);

    const fetchTransactions = async () => {
        try {
            const res = await api.get('/transactions');
            setTransactions(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAccounts = async () => {
        try {
            const res = await api.get('/accounts');
            setAccounts(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/transactions', formData);
            setIsModalOpen(false);
            fetchTransactions();
            // Reset form
            setFormData({
                amount: '',
                type: 'EXPENSE',
                category: '',
                date: new Date().toISOString().split('T')[0],
                description: '',
                account_id: '',
                related_account_id: ''
            })
        } catch (err) {
            console.error(err);
            alert("Failed to add transaction");
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'INCOME': return <div className="p-2 bg-green-100 text-green-600 rounded-full"><ArrowDownLeft size={18} /></div>;
            case 'EXPENSE': return <div className="p-2 bg-red-100 text-red-600 rounded-full"><ArrowUpRight size={18} /></div>;
            case 'TRANSFER': return <div className="p-2 bg-blue-100 text-blue-600 rounded-full"><ArrowRightLeft size={18} /></div>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 font-medium active:scale-95 transform transition-transform"
                >
                    <Plus size={20} />
                    <span>Add Transaction</span>
                </button>
            </div>

            {/* Filters / Search Bar (Visual only for now) */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                    />
                </div>
                <button className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center gap-2">
                    <Filter size={18} />
                    <span className="hidden sm:inline">Filter</span>
                </button>
            </div>

            {/* List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                {transactions.length === 0 && !loading && (
                    <div className="p-8 text-center text-slate-500">No transactions found.</div>
                )}

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Transaction</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {transactions.map((txn) => (
                                <tr key={txn.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-4">
                                        {getIcon(txn.type)}
                                        <span className="font-medium text-slate-800">{txn.description || 'No Description'}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium border border-slate-200">
                                            {txn.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">{format(new Date(txn.date), 'MMM dd, yyyy')}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                            <span className="text-sm text-slate-600">Completed</span>
                                        </div>
                                    </td>
                                    <td className={clsx(
                                        "px-6 py-4 text-right font-semibold",
                                        txn.type === 'INCOME' ? 'text-green-600' : 'text-slate-900'
                                    )}>
                                        {txn.type === 'EXPENSE' ? '-' : '+'}₹{txn.amount.toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                    {transactions.map((txn) => (
                        <div key={txn.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                            <div className="flex items-center gap-3">
                                {getIcon(txn.type)}
                                <div>
                                    <p className="font-semibold text-slate-900">{txn.description || 'Transaction'}</p>
                                    <p className="text-xs text-slate-500">{format(new Date(txn.date), 'MMM dd')} • {txn.category}</p>
                                </div>
                            </div>
                            <span className={clsx(
                                "font-semibold",
                                txn.type === 'INCOME' ? 'text-green-600' : 'text-slate-900'
                            )}>
                                {txn.type === 'EXPENSE' ? '-' : '+'}₹{txn.amount.toLocaleString()}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-fade-in scale-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800">New Transaction</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><Plus className="rotate-45" size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Type Tabs */}
                            <div className="flex bg-slate-100 p-1 rounded-lg">
                                {['EXPENSE', 'INCOME', 'TRANSFER'].map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type })}
                                        className={clsx(
                                            "flex-1 py-2 text-sm font-medium rounded-md transition-all",
                                            formData.type === type ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                                        )}
                                    >
                                        {type.charAt(0) + type.slice(1).toLowerCase()}
                                    </button>
                                ))}
                            </div>

                            <div className="text-center py-4">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Amount</label>
                                <div className="flex items-center justify-center text-4xl font-bold text-slate-900">
                                    <span className="text-slate-300 mr-1">₹</span>
                                    <input
                                        type="number"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        className="w-48 text-center outline-none bg-transparent placeholder:text-slate-200"
                                        placeholder="0.00"
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                                    placeholder="What's this for?"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white"
                                    required
                                >
                                    <option value="">Select Category</option>
                                    <option value="Food">Food</option>
                                    <option value="Transport">Transport</option>
                                    <option value="Shopping">Shopping</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Salary">Salary</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Account</label>
                                <select
                                    value={formData.account_id}
                                    onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white"
                                    required
                                >
                                    <option value="">Select Account</option>
                                    {accounts.map(acc => (
                                        <option key={acc._id} value={acc._id}>{acc.name} ({acc.type})</option>
                                    ))}
                                </select>
                            </div>

                            {formData.type === 'TRANSFER' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">To Account</label>
                                    <select
                                        value={formData.related_account_id}
                                        onChange={(e) => setFormData({ ...formData, related_account_id: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white"
                                        required
                                    >
                                        <option value="">Select Destination Account</option>
                                        {accounts
                                            .filter(acc => acc._id !== formData.account_id)
                                            .map(acc => (
                                                <option key={acc._id} value={acc._id}>{acc.name} ({acc.type})</option>
                                            ))}
                                    </select>
                                </div>
                            )}

                            <div className="pt-2">
                                <button type="submit" className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-xl hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-500/25">
                                    Save Transaction
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Transactions;
