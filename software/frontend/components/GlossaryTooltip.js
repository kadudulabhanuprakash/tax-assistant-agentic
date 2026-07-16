import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

const GLOSSARY_TERMS = {
    "80C": "A tax deduction section that allows reduction of taxable income by up to ₹1.5 lakh via investments like PPF, EPF, and Life Insurance.",
    "80D": "A deduction for medical insurance premiums paid for self, family, and parents.",
    "HRA": "House Rent Allowance. A salary component that can be claimed as deduction if you live in a rented accommodation.",
    "Standard Deduction": "A flat deduction of ₹50,000 available to all salaried individuals essentially replacing medical and transport allowances.",
    "Old Regime": "The traditional tax system with higher tax rates but allows claiming various exemptions and deductions (80C, HRA, etc.).",
    "New Regime": "A simplified tax system with lower tax rates but disallows most exemptions and deductions.",
    "Cess": "Health and Education Cess levied at 4% on the income tax payable.",
    "TDS": "Tax Deducted at Source. Tax collected by the employer/payer on behalf of the government."
};

const GlossaryTooltip = ({ term, children }) => {
    const [isVisible, setIsVisible] = useState(false);

    // Normalize term for lookup (case-insensitive)
    const lookupTerm = Object.keys(GLOSSARY_TERMS).find(
        k => k.toLowerCase() === term.toLowerCase()
    );

    const definition = lookupTerm ? GLOSSARY_TERMS[lookupTerm] : null;

    if (!definition) {
        return <span>{children}</span>;
    }

    return (
        <span
            className="relative inline-flex items-center gap-1 cursor-help border-b border-dotted border-slate-500 hover:border-blue-400 group"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            <HelpCircle className="w-3 h-3 text-slate-500 group-hover:text-blue-400" />

            {isVisible && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200">
                    <div className="text-xs font-bold text-blue-300 mb-1">{lookupTerm}</div>
                    <div className="text-xs text-slate-200 leading-relaxed">{definition}</div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-slate-800 border-r border-b border-slate-600"></div>
                </div>
            )}
        </span>
    );
};

export default GlossaryTooltip;
