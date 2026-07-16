import React from 'react';

export default function AnalysisDashboard({ results }) {
    const { old_regime, new_regime, recommendation, savings, summary } = results.tax;

    const isOldRegime = recommendation === "Old Regime";

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">

            {/* Top Row: Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <SummaryCard label="Total Income" value={summary.gross_income} color="blue" />
                <SummaryCard label="Deductions" value={summary.total_deductions_eligible} color="green" />
                <SummaryCard
                    label="Tax (Old Regime)"
                    value={old_regime.tax_payable}
                    color="slate"
                    highlight={isOldRegime}
                />
                <SummaryCard
                    label="Tax (New Regime)"
                    value={new_regime.tax_payable}
                    color="slate"
                    highlight={!isOldRegime}
                />
            </div>

            {/* Hero Section: Regime Comparison */}
            <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

                <h2 className="text-2xl font-bold text-center mb-8 text-white">Regime Comparison</h2>

                <div className="flex flex-col md:flex-row gap-8 items-stretch justify-center">

                    {/* Old Regime Card */}
                    <RegimeCard
                        title="Old Regime"
                        tax={old_regime.tax_payable}
                        taxable={old_regime.taxable_income}
                        isWinner={isOldRegime}
                        deductions={summary.total_deductions_eligible}
                    />

                    {/* VS Badge */}
                    <div className="flex items-center justify-center">
                        <div className="bg-slate-800 rounded-full p-3 font-bold text-slate-400 border border-slate-700">VS</div>
                    </div>

                    {/* New Regime Card */}
                    <RegimeCard
                        title="New Regime"
                        tax={new_regime.tax_payable}
                        taxable={new_regime.taxable_income}
                        isWinner={!isOldRegime}
                        note="No Deductions Allowed"
                    />
                </div>

                {/* Savings Banner */}
                <div className="mt-10 max-w-lg mx-auto bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4 text-center">
                    <div className="text-slate-300 mb-1">We recommend the <strong className="text-white">{recommendation}</strong></div>
                    <div className="text-3xl font-bold text-green-400">
                        You save ₹{Math.round(savings).toLocaleString()}
                    </div>
                </div>
            </div>
        </div>
    );
}

function SummaryCard({ label, value, color, highlight }) {
    const format = (v) => `₹${Math.round(v).toLocaleString()}`;

    return (
        <div className={`
            bg-slate-800/80 backdrop-blur-sm p-4 rounded-xl border transition-all
            ${highlight ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] scale-105 z-10' : 'border-slate-700/50'}
        `}>
            <div className="text-slate-400 text-sm mb-1">{label}</div>
            <div className={`text-xl font-bold text-white`}>
                {format(value)}
            </div>
        </div>
    );
}

function RegimeCard({ title, tax, taxable, isWinner, deductions, note }) {
    return (
        <div className={`
            flex-1 p-6 rounded-2xl border transition-all relative flex flex-col justify-between
            ${isWinner
                ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-green-500 shadow-xl scale-105 z-10'
                : 'bg-slate-900 border-slate-800 opacity-80 hover:opacity-100'}
        `}>
            {isWinner && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Recommended
                </div>
            )}

            <div className="text-center mb-6">
                <h3 className="text-slate-400 font-medium mb-1">{title}</h3>
                <div className="text-4xl font-bold text-white">₹{Math.round(tax).toLocaleString()}</div>
                <div className="text-sm text-slate-500 mt-2">Tax Payable</div>
            </div>

            <div className="space-y-3 border-t border-slate-800/50 pt-4">
                <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Taxable Income</span>
                    <span className="text-white">₹{Math.round(taxable).toLocaleString()}</span>
                </div>
                {deductions > 0 && (
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Deductions</span>
                        <span className="text-green-400">- ₹{Math.round(deductions).toLocaleString()}</span>
                    </div>
                )}
                {note && (
                    <div className="text-xs text-slate-500 text-center italic mt-2">{note}</div>
                )}
            </div>
        </div>
    );
}
