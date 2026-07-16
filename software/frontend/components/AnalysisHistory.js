import React, { useEffect, useState } from 'react';
import { History, FileText, ChevronRight } from 'lucide-react';

const AnalysisHistory = ({ onSelectHistory }) => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        // Load history from localStorage
        const saved = localStorage.getItem('tax_assistant_history');
        if (saved) {
            try {
                setHistory(JSON.parse(saved).slice(0, 5)); // Limit to last 5
            } catch (e) {
                console.error("Failed to load history", e);
            }
        }
    }, []);

    const saveToHistory = (result) => {
        const newItem = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            income: result.income?.salary_income || 0,
            regime: result.tax?.recommendation || "Unknown"
        };

        const newHistory = [newItem, ...history].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem('tax_assistant_history', JSON.stringify(newHistory));
    };

    // Expose save function globally or via context? 
    // For this simple app, we might need to pass this up or handle saving in parent.
    // We'll just export this component for display first.

    if (history.length === 0) return null;

    return (
        <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 mt-8">
            <div className="flex items-center gap-2 mb-4 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                <History className="w-4 h-4" />
                Recent Analyses
            </div>

            <div className="space-y-2">
                {history.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors group"
                        onClick={() => alert("Restoring history not implemented yet!")}
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-700 p-2 rounded text-slate-300">
                                <FileText className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-slate-200">Analysis from {item.date}</div>
                                <div className="text-xs text-slate-500">Income: ₹{item.income.toLocaleString()} • {item.regime}</div>
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnalysisHistory;
