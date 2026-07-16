import React, { useState } from 'react';
import GlossaryTooltip from './GlossaryTooltip';
import TransactionReviewTable from './TransactionReviewTable';
import { ArrowLeftRight, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

export default function ResultsDisplay({ data, jobId, token, onReviewUpdate }) {
    const [extraInvestment, setExtraInvestment] = useState(0);

    if (!data) return null;

    // Handle transaction review updates
    const handleReviewConfirm = (transactionId, updatedData) => {
        if (onReviewUpdate) {
            onReviewUpdate(transactionId, updatedData);
        }
    };

    // Basic Logic for Simulator (Client-Side approximation)
    // Only affects Old Regime usually
    const currentTax = data.tax?.old_regime?.tax_payable ?? 0;
    const simulatedDeduction = extraInvestment;
    // VERY rough approximation: 30% savings on investment
    const savingsFromExtra = simulatedDeduction * 0.30;
    const simulatedTax = Math.max(0, currentTax - savingsFromExtra);

    return (
        <div className="space-y-6">

            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <h2 className="text-2xl font-bold text-teal-400">Analysis Complete</h2>
                <span className="bg-teal-900/50 text-teal-300 px-3 py-1 rounded-full text-sm font-medium border border-teal-500/30">
                    Verified by AI
                </span>
            </div>

            {/* UPI Transaction Review Section */}
            {data.upi_review && data.upi_review.length > 0 && (
                <TransactionReviewTable
                    transactions={data.upi_review}
                    jobId={jobId}
                    token={token}
                    onConfirm={handleReviewConfirm}
                />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700">
                    <h3 className="text-slate-400 text-sm uppercase font-semibold mb-4">Total Income</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-slate-300">Salary</span>
                            <span className="font-mono">₹{data.income?.salary_income ?? 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-300">Interest</span>
                            <span className="font-mono">₹{data.income?.interest_income ?? 0}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-slate-800">
                            <span className="text-white font-bold">Total</span>
                            <span className="font-mono text-xl text-white">
                                ₹{
                                    (data.income?.salary_income ?? 0) +
                                    (data.income?.interest_income ?? 0) +
                                    (data.income?.capital_gains ?? 0) +
                                    (data.income?.other_sources ?? 0)
                                }
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700">
                    <h3 className="text-slate-400 text-sm uppercase font-semibold mb-4">Detected Deductions</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {(Array.isArray(data.deductions) ? data.deductions : []).map((d, i) => (
                            <div key={i} className="flex justify-between bg-slate-800 p-2 rounded text-sm">
                                <div>
                                    <span className="text-blue-300 font-bold block">
                                        <GlossaryTooltip term={d.section || d.type}>{d.section || d.type}</GlossaryTooltip>
                                    </span>
                                    <span className="text-slate-400 text-xs">{d.description || ""}</span>
                                </div>
                                <span className="font-mono">₹{d.amount ?? 0}</span>
                            </div>
                        ))}
                        {(!Array.isArray(data.deductions) || data.deductions.length === 0) && (
                            <p className="text-slate-500 italic">No deductions found in this document.</p>
                        )}
                    </div>
                </div>

            </div>

            {/* Regime Comparison Chart */}
            <div className="p-6 rounded-xl border bg-slate-800/50 border-slate-700">
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <ArrowLeftRight className="w-5 h-5 text-blue-400" />
                    Regime Comparison
                </h3>

                <div className="h-64 w-full mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                            { name: 'Old Regime', tax: simulatedTax, color: '#3b82f6' },
                            { name: 'New Regime', tax: data.tax?.new_regime?.tax_payable ?? 0, color: '#14b8a6' }
                        ]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" tickFormatter={(value) => `₹${value / 1000}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                                formatter={(value) => [`₹${value.toLocaleString()}`, 'Tax Payable']}
                            />
                            <Bar dataKey="tax" radius={[4, 4, 0, 0]}>
                                <Cell fill="#3b82f6" /> {/* Old Regime Blue */}
                                <Cell fill="#14b8a6" /> {/* New Regime Teal */}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="p-3 bg-indigo-900/20 rounded text-center border border-indigo-500/30">
                    <span className="text-slate-300">Recommendation:</span>
                    <span className="font-bold ml-2 text-amber-400">
                        Switch to {data.tax?.recommendation ?? "New Regime"}
                    </span>
                    <p className="text-sm text-slate-400 mt-1">
                        Potential Savings: <span className="text-green-400 font-bold">₹{data.tax?.savings?.toLocaleString() ?? 0}</span>
                    </p>
                </div>

            </div>

            {/* Regime Simulator (Phase 2 Enhancement) */}
            <div className="p-6 rounded-xl border bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-green-400" />
                    Tax Saver Simulator
                </h3>
                <p className="text-sm text-slate-400 mb-6">Estimate impact of additional investments (e.g., PPF, ELSS) on Old Regime.</p>

                <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                        <span>Extra Investment: <span className="font-mono text-blue-300">₹{extraInvestment.toLocaleString()}</span></span>
                        <span className="text-slate-500">Max: ₹1,50,000</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="150000"
                        step="5000"
                        value={extraInvestment}
                        onChange={(e) => setExtraInvestment(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>

                <div className="flex justify-between items-center bg-slate-950/50 p-4 rounded-lg">
                    <div>
                        <div className="text-xs text-slate-500 uppercase">Simulated Old Regime Tax</div>
                        <div className="text-xl font-mono font-bold text-white relative">
                            ₹{simulatedTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            {extraInvestment > 0 && <span className="absolute -top-3 -right-12 text-xs bg-green-500/20 text-green-400 px-1 rounded">-{Math.round(savingsFromExtra)}</span>}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-slate-500">New Regime (Fixed)</div>
                        <div className="font-mono text-slate-400">₹{data.tax?.new_regime?.tax_payable ?? 0}</div>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-3">Optimization Tips</h3>
                <ul className="space-y-2">
                    {(Array.isArray(data.suggestions) ? data.suggestions : []).map((tip, i) => (
                        <li key={i} className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 text-slate-300 text-sm flex gap-3">
                            <div className="min-w-[4px] bg-blue-500 rounded-full"></div>
                            {tip}
                        </li>
                    ))}
                </ul>
            </div>

        </div>
    );
}
