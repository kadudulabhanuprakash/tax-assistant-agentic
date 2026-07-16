import React, { useState } from 'react';

export default function VerificationScreen({
    extractedData,
    onConfirm,
    onCancel,
    isProcessing
}) {
    // Flatten structure for editing: { "salary_income": 980000, "80C": 150000 ... }
    const [formData, setFormData] = useState(() => {
        const income = extractedData.income || {};
        const deductions = extractedData.deductions?.deductions || [];

        // Convert deductions list to a map for easier editing
        const dedMap = {};
        deductions.forEach(d => {
            dedMap[d.type] = (dedMap[d.type] || 0) + parseFloat(d.amount);
        });

        return {
            salary_income: income.salary_income || 0,
            interest_income: income.interest_income || 0,
            other_sources: income.other_sources || 0,
            "80C": dedMap["80C"] || 0,
            "80D": dedMap["80D"] || 0,
            "HRA": dedMap["HRA"] || 0,
            "80CCD(1B)": dedMap["80CCD(1B)"] || 0,
            "24(b)": dedMap["24(b)"] || 0
        };
    });

    const [financialProfile, setFinancialProfile] = useState({
        rentPaid: formData["HRA"] > 0,
        healthInsurance: formData["80D"] > 0,
        parents: false
    });

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: parseFloat(value) || 0
        }));
    };

    const handleSubmit = () => {
        // Reconstruct the data structure expected by backend
        const finalData = {
            income: {
                salary_income: formData.salary_income,
                interest_income: formData.interest_income,
                other_sources: formData.other_sources,
                capital_gains: 0 // hidden field for now
            },
            deductions: {
                deductions: [
                    { type: "80C", amount: formData["80C"] },
                    { type: "80D", amount: formData["80D"] },
                    { type: "HRA", amount: formData["HRA"] },
                    { type: "80CCD(1B)", amount: formData["80CCD(1B)"] },
                    { type: "24(b)", amount: formData["24(b)"] }
                ]
            },
            profile: financialProfile
        };
        onConfirm(finalData);
    };

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Verify Extracted Data</h2>
                        <p className="text-slate-400">Please review and edit values before we calculate your tax.</p>
                    </div>

                    <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        Always verify before final calculation
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Financial Profile Questions */}
                    <div className="md:col-span-2 bg-blue-500/10 border border-blue-500/20 p-6 rounded-xl">
                        <h3 className="text-lg font-semibold text-blue-300 mb-4">Financial Profile</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <ProfileToggle
                                label="Live in Rented House?"
                                checked={financialProfile.rentPaid}
                                onChange={(c) => setFinancialProfile(p => ({ ...p, rentPaid: c }))}
                            />
                            <ProfileToggle
                                label="Have Specific Health Ins?"
                                checked={financialProfile.healthInsurance}
                                onChange={(c) => setFinancialProfile(p => ({ ...p, healthInsurance: c }))}
                            />
                            <ProfileToggle
                                label="Paying Home Loan?"
                                checked={formData["24(b)"] > 0}
                                onChange={(c) => handleChange("24(b)", c ? 1 : 0)}
                            />
                            <ProfileToggle
                                label="Investing in NPS?"
                                checked={formData["80CCD(1B)"] > 0}
                                onChange={(c) => handleChange("80CCD(1B)", c ? 1 : 0)}
                            />
                        </div>
                    </div>

                    {/* Income Section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-800 pb-2">Income Details</h3>

                        <div className="bg-slate-800/50 p-4 rounded-xl space-y-4">
                            <InputGroup
                                label="Salary Income"
                                value={formData.salary_income}
                                onChange={(v) => handleChange('salary_income', v)}
                            />
                            <InputGroup
                                label="Interest Income"
                                value={formData.interest_income}
                                onChange={(v) => handleChange('interest_income', v)}
                            />
                            <InputGroup
                                label="Other / Capital Gains"
                                value={formData.other_sources}
                                onChange={(v) => handleChange('other_sources', v)}
                            />
                        </div>
                    </div>

                    {/* Deductions Section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-green-400 border-b border-slate-800 pb-2">Deductions Detected</h3>

                        <div className="bg-slate-800/50 p-4 rounded-xl space-y-4">
                            <InputGroup
                                label="Section 80C (EPF, LIC, PPF)"
                                value={formData["80C"]}
                                onChange={(v) => handleChange('80C', v)}
                                hint="Max ₹1.5L"
                            />
                            <InputGroup
                                label="Section 80D (Health Ins)"
                                value={formData["80D"]}
                                onChange={(v) => handleChange('80D', v)}
                            />
                            <InputGroup
                                label="HRA Exemption"
                                value={formData["HRA"]}
                                onChange={(v) => handleChange('HRA', v)}
                            />
                            <InputGroup
                                label="Home Loan Interest (24b)"
                                value={formData["24(b)"]}
                                onChange={(v) => handleChange('24(b)', v)}
                            />
                        </div>
                    </div>
                </div>

                {/* Confirm Actions */}
                <div className="mt-8 flex justify-end gap-4 border-t border-slate-800 pt-6">
                    <button
                        onClick={onCancel}
                        className="px-6 py-2 text-slate-400 hover:text-white transition-colors"
                        disabled={isProcessing}
                    >
                        Retake Upload
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isProcessing}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                    >
                        {isProcessing ? (
                            <>
                                <span className="animate-spin rounded-full h-4 w-4 border-2 border-b-transparent border-white"></span>
                                Calculating...
                            </>
                        ) : (
                            <>Confirm & Calculate Tax →</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

function InputGroup({ label, value, onChange, hint }) {
    return (
        <div className="flex flex-col gap-1">
            <div className="flex justify-between">
                <label className="text-sm font-medium text-slate-300">{label}</label>
                {hint && <span className="text-xs text-slate-500">{hint}</span>}
            </div>
            <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500">₹</span>
                <input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-7 pr-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                />
                <div className="absolute right-3 top-2.5 text-slate-600 group hover:text-slate-400 cursor-pointer">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                </div>
            </div>
        </div>
    );
}

function ProfileToggle({ label, checked, onChange }) {
    return (
        <label className={`
            flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all
            ${checked ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'}
        `}>
            <span className="text-sm font-medium">{label}</span>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-800"
            />
        </label>
    );
}
