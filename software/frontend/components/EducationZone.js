import React from 'react';

export default function EducationZone() {
    const articles = [
        {
            title: "Old vs New Regime (2025)",
            desc: "Which one is better for salaried employees? A complete breakdown.",
            tag: "Comparison"
        },
        {
            title: "Section 80C Simplified",
            desc: "List of all 15+ investment options that save tax under 80C.",
            tag: "Guide"
        },
        {
            title: "Health Insurance Deductions",
            desc: "How to claim maximum benefits for parents and self under 80D.",
            tag: "80D"
        },
        {
            title: "Common Filing Mistakes",
            desc: "Avoid these 5 errors that lead to tax notices.",
            tag: "Tips"
        }
    ];

    return (
        <div className="mt-20 border-t border-slate-800 pt-16 pb-8">
            <h3 className="text-xl font-bold text-center text-slate-300 mb-8">Tax Literacy Corner</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {articles.map((art, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-xl hover:bg-slate-800/50 cursor-pointer transition-colors group">
                        <div className="text-xs text-slate-500 mb-2 font-mono uppercase">{art.tag}</div>
                        <h4 className="text-slate-200 font-semibold text-sm mb-2 group-hover:text-blue-400">{art.title}</h4>
                        <p className="text-slate-500 text-xs leading-relaxed">{art.desc}</p>
                    </div>
                ))}
            </div>

            <div className="text-center mt-12 text-slate-600 text-xs">
                Disclaimer: This tool calculates estimates based on FY 2024-25 rules. Please consult a CA before filing.
            </div>
        </div>
    );
}
