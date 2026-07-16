import React from 'react';

export default function OptimizationPlan({ suggestions }) {
    if (!suggestions || suggestions.length === 0) return null;

    return (
        <div className="mt-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span>🚀</span> Your Personalized Optimization Plan
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {suggestions.map((item, index) => (
                    <PlanCard key={index} item={item} />
                ))}
            </div>
        </div>
    );
}

function PlanCard({ item }) {
    return (
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-blue-500/50 transition-all hover:shadow-xl group">
            <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide">
                    {item.type || "Suggestion"}
                </div>
                {item.saving && (
                    <div className="text-green-400 font-semibold text-sm bg-green-500/10 px-2 py-1 rounded">
                        Save {item.saving}
                    </div>
                )}
            </div>

            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                {item.title}
            </h3>

            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                {item.desc}
            </p>

            {/* Resources Section - Contextual Links */}
            {item.resources && (
                <div className="border-t border-slate-700/50 pt-4 mt-auto">
                    <div className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">Learn & Act</div>
                    <div className="flex gap-3 flex-wrap">
                        {item.resources.official && (
                            <a href={item.resources.official} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 bg-slate-700/50 px-3 py-1.5 rounded-full hover:bg-slate-700 transition-colors">
                                <span>🏛️</span> Official Rule
                            </a>
                        )}
                        {item.resources.video && (
                            <a href={item.resources.video} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 bg-slate-700/50 px-3 py-1.5 rounded-full hover:bg-slate-700 transition-colors">
                                <span>▶️</span> Watch Video
                            </a>
                        )}
                        {item.resources.guide && (
                            <a href={item.resources.guide} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-300 hover:text-white bg-slate-700/50 px-3 py-1.5 rounded-full hover:bg-slate-700 transition-colors">
                                <span>📘</span> Read Guide
                            </a>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
