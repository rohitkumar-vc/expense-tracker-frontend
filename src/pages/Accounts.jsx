import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, CreditCard, Landmark, Trash2 } from 'lucide-react';
import clsx from 'clsx';

const Accounts = () => {
    const [accounts, setAccounts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', type: 'BANK', balance: '', credit_limit: '' });

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            const res = await api.get('/accounts');
            setAccounts(res.data);
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/accounts/${id}`);
            fetchAccounts();
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (payload.type === 'BANK') {
                payload.balance = parseFloat(payload.balance || 0);
            } else {
                payload.credit_limit = parseFloat(payload.credit_limit || 0);
                payload.current_debt = 0;
            }
            await api.post('/accounts', payload);
            setIsModalOpen(false);
            setFormData({ name: '', type: 'BANK', balance: '', credit_limit: '' });
            fetchAccounts();
        } catch (err) { console.error(err); }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-900">Accounts</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 font-medium active:scale-95 transform transition-transform"
                >
                    <Plus size={20} />
                    <span>Add Account</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map((acc) => (
                    <div key={acc._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative group overflow-hidden">
                        <div className={clsx("absolute top-0 right-0 w-24 h-24 rounded-full -mr-10 -mt-10 opacity-10",
                            acc.type === 'BANK' ? "bg-indigo-600" : "bg-purple-600"
                        )}></div>

                        <div className="flex justify-between items-start mb-6">
                            <div className={clsx("p-3 rounded-xl",
                                acc.type === 'BANK' ? "bg-indigo-50 text-indigo-600" : "bg-purple-50 text-purple-600"
                            )}>
                                {acc.type === 'BANK' ? <Landmark size={24} /> : <CreditCard size={24} />}
                            </div>
                            <button onClick={() => handleDelete(acc._id)} className="text-slate-300 hover:text-red-500 transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mb-1">{acc.name}</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-4">{acc.type.replace('_', ' ')}</p>

                        <div className="space-y-1">
                            {acc.type === 'BANK' ? (
                                <div>
                                    <p className="text-sm text-slate-400">Current Balance</p>
                                    <p className="text-2xl font-bold text-slate-900">₹{acc.balance?.toLocaleString()}</p>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-400">Available</span>
                                        <span className="font-semibold text-green-600">₹{(acc.credit_limit - acc.current_debt).toLocaleString()}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                                        <div
                                            className="bg-purple-600 h-2 rounded-full"
                                            style={{ width: `${(acc.current_debt / acc.credit_limit) * 100}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-slate-400 text-right">
                                        Debt: <span className="text-slate-600 font-semibold">₹{acc.current_debt?.toLocaleString()}</span> of ₹{acc.credit_limit?.toLocaleString()}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-fade-in scale-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800">Add Account</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><Plus className="rotate-45" size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Account Type</label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white"
                                >
                                    <option value="BANK">Bank Account</option>
                                    <option value="CREDIT_CARD">Credit Card</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Account Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                                    placeholder="e.g. Chase Sapphire, Main Savings"
                                    required
                                />
                            </div>

                            {formData.type === 'BANK' ? (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Initial Balance</label>
                                    <input
                                        type="number"
                                        value={formData.balance}
                                        onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                                        placeholder="0.00"
                                    />
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Credit Limit</label>
                                    <input
                                        type="number"
                                        value={formData.credit_limit}
                                        onChange={(e) => setFormData({ ...formData, credit_limit: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                                        placeholder="50000"
                                        required
                                    />
                                </div>
                            )}

                            <div className="pt-2">
                                <button type="submit" className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-xl hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-lg shadow-indigo-500/25">
                                    Create Account
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Accounts;
