import React, { useState } from 'react';
import { Check, X, Edit2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function TransactionReviewTable({ transactions, onConfirm, jobId, token }) {
    const [editingId, setEditingId] = useState(null);
    const [editedData, setEditedData] = useState({});

    const handleEdit = (transaction) => {
        setEditingId(transaction.id || transaction.date);
        setEditedData({
            category: transaction.category,
            section: transaction.section,
            amount: transaction.amount
        });
    };

    const handleSave = async (transactionId) => {
        try {
            const response = await fetch(`http://localhost:8000/review/${jobId}/confirm`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    transaction_id: transactionId,
                    ...editedData
                })
            });

            if (response.ok) {
                toast.success('Transaction updated! Recalculating tax...');
                onConfirm(transactionId, editedData);
                setEditingId(null);
            }
        } catch (error) {
            toast.error('Failed to update transaction');
        }
    };

    const handleReject = async (transactionId) => {
        try {
            const response = await fetch(`http://localhost:8000/review/${jobId}/reject`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ transaction_id: transactionId })
            });

            if (response.ok) {
                toast.success('Transaction rejected');
                onConfirm(transactionId, { rejected: true });
            }
        } catch (error) {
            toast.error('Failed to reject transaction');
        }
    };

    if (!transactions || transactions.length === 0) {
        return null;
    }

    return (
        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6 mt-6">
            <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-white">Review Transactions</h3>
                <span className="text-xs bg-amber-900/30 text-amber-300 px-2 py-1 rounded-full">
                    {transactions.length} need review
                </span>
            </div>

            <p className="text-sm text-slate-400 mb-4">
                These transactions need your confirmation. Edit categories if needed.
            </p>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="border-b border-slate-700">
                        <tr className="text-left text-slate-400">
                            <th className="pb-3 font-medium">Date</th>
                            <th className="pb-3 font-medium">Description</th>
                            <th className="pb-3 font-medium">Amount</th>
                            <th className="pb-3 font-medium">Category</th>
                            <th className="pb-3 font-medium">Section</th>
                            <th className="pb-3 font-medium">Confidence</th>
                            <th className="pb-3 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((txn, index) => {
                            const txnId = txn.id || txn.date + index;
                            const isEditing = editingId === txnId;

                            return (
                                <motion.tr
                                    key={txnId}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors"
                                >
                                    <td className="py-3 text-slate-300">{txn.date}</td>
                                    <td className="py-3 text-slate-300 max-w-xs truncate" title={txn.description}>
                                        {txn.description}
                                    </td>
                                    <td className="py-3 font-mono text-white">₹{txn.amount.toLocaleString()}</td>
                                    <td className="py-3">
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editedData.category}
                                                onChange={(e) => setEditedData({ ...editedData, category: e.target.value })}
                                                className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white text-sm w-32"
                                            />
                                        ) : (
                                            <span className="text-slate-300">{txn.category}</span>
                                        )}
                                    </td>
                                    <td className="py-3">
                                        {isEditing ? (
                                            <select
                                                value={editedData.section || ''}
                                                onChange={(e) => setEditedData({ ...editedData, section: e.target.value })}
                                                className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white text-sm"
                                            >
                                                <option value="">None</option>
                                                <option value="80C">80C</option>
                                                <option value="80D">80D</option>
                                                <option value="HRA">HRA</option>
                                                <option value="24">24 (Home Loan)</option>
                                            </select>
                                        ) : (
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${txn.section ? 'bg-blue-900/30 text-blue-300' : 'bg-slate-800 text-slate-500'
                                                }`}>
                                                {txn.section || 'None'}
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 bg-slate-800 rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full ${txn.confidence >= 0.75 ? 'bg-green-500' :
                                                            txn.confidence >= 0.5 ? 'bg-amber-500' : 'bg-red-500'
                                                        }`}
                                                    style={{ width: `${txn.confidence * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-400">
                                                {Math.round(txn.confidence * 100)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {isEditing ? (
                                                <>
                                                    <button
                                                        onClick={() => handleSave(txnId)}
                                                        className="p-1.5 bg-green-600 hover:bg-green-500 rounded transition-colors"
                                                        title="Save"
                                                    >
                                                        <Check className="w-4 h-4 text-white" />
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingId(null)}
                                                        className="p-1.5 bg-slate-700 hover:bg-slate-600 rounded transition-colors"
                                                        title="Cancel"
                                                    >
                                                        <X className="w-4 h-4 text-white" />
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => handleEdit(txn)}
                                                        className="p-1.5 bg-blue-600 hover:bg-blue-500 rounded transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-4 h-4 text-white" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(txnId)}
                                                        className="p-1.5 bg-red-600 hover:bg-red-500 rounded transition-colors"
                                                        title="Reject"
                                                    >
                                                        <X className="w-4 h-4 text-white" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
