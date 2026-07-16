import React from 'react';
import { ExternalLink, BookOpen, Shield } from 'lucide-react';

export default function SmartSuggestions({ recommendation }) {
    const isNewRegime = recommendation && recommendation.includes("New");

    return (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Official Resources */}
            <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-blue-300">
                    <Shield className="w-5 h-5" />
                    Official Resources
                </h3>
                <div className="space-y-3">
                    <a href="https://www.incometax.gov.in/iec/foportal/" target="_blank" className="flex items-center justify-between p-3 bg-slate-700/50 rounded hover:bg-slate-700 transition">
                        <span className="text-slate-200">Income Tax e-Filing Portal</span>
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                    </a>
                    <a href="https://www.incometax.gov.in/iec/foportal/help/individual" target="_blank" className="flex items-center justify-between p-3 bg-slate-700/50 rounded hover:bg-slate-700 transition">
                        <span className="text-slate-200">Deduction Rules (Official)</span>
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                    </a>
                </div>
            </div>

            {/* 2. Contextual Advice */}
            <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-indigo-300">
                    <BookOpen className="w-5 h-5" />
                    {isNewRegime ? "New Regime Insights" : "Old Regime Insights"}
                </h3>

                {isNewRegime ? (
                    <div className="space-y-2 text-sm text-slate-300">
                        <p>• Standard Deduction (₹75,000) is your main benefit.</p>
                        <p>• Most Chapter VI-A deductions (80C, 80D) are NOT available.</p>
                        <p>• Lower tax rates apply to all income slabs.</p>
                        <a href="https://cleartax.in/s/new-tax-regime-income-tax" target="_blank" className="text-blue-400 hover:underline mt-2 block">Read Explainer on ClearTax →</a>
                    </div>
                ) : (
                    <div className="space-y-2 text-sm text-slate-300">
                        <p>• maximize 80C (PPF, ELSS) up to ₹1.5L.</p>
                        <p>• Claim HRA if you live in rented accommodation.</p>
                        <p>• 80D Medical Insurance premiums are deductible.</p>
                        <a href="https://cleartax.in/s/80c-80-deductions" target="_blank" className="text-blue-400 hover:underline mt-2 block">Guide to 80C Deductions →</a>
                    </div>
                )}
            </div>
        </div>
    );
}
