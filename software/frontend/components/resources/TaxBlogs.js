import React from 'react';
import { BookOpen, FileText, Info } from 'lucide-react';

const BLOG_POSTS = [
    {
        title: "Old vs New Regime: 2024 Guide",
        summary: "The New Regime offers lower rates but fewer deductions. The Old Regime allows 80C, 80D, and HRA. Choose New if your deductions are low (< ₹1.5L).",
        icon: <Info className="w-5 h-5 text-blue-400" />
    },
    {
        title: "Section 80C Explained",
        summary: "Save up to ₹46,800 in tax by investing ₹1.5L in PPF, ELSS Mutual Funds, or LIC. This is the most popular deduction.",
        icon: <FileText className="w-5 h-5 text-green-400" />
    },
    {
        title: "Standard Deduction",
        summary: "A flat ₹50,000 (now ₹75,000 in New Regime 2024-25) deduction available to all salaried employees without any proof.",
        icon: <BookOpen className="w-5 h-5 text-amber-400" />
    }
];

export default function TaxBlogs() {
    return (
        <div className="mt-12 border-t border-slate-700 pt-8">
            <h2 className="text-2xl font-bold mb-6 text-slate-200">Tax Literacy Corner</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {BLOG_POSTS.map((post, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 p-5 rounded-xl hover:border-slate-600 transition">
                        <div className="mb-3">{post.icon}</div>
                        <h3 className="font-semibold text-lg text-slate-100 mb-2">{post.title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{post.summary}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
