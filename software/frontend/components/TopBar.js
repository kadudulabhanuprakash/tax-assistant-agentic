import React from 'react';

export default function TopBar({ currentStep, onLogout }) {
    const steps = [
        { id: 'upload', label: 'Upload' },
        { id: 'verify', label: 'Verify' },
        { id: 'compare', label: 'Compare' },
        { id: 'optimize', label: 'Optimize' }
    ];

    return (
        <div className="w-full bg-slate-900 border-b border-slate-800 p-4 mb-8 sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
                {/* Brand */}
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-green-500 bg-clip-text text-transparent">
                        TaxAssistant AI
                    </h1>
                    <span className="text-xs text-slate-500">Intelligent · Local · Secure</span>
                </div>

                {/* Step Indicator */}
                <div className="flex items-center gap-2">
                    {steps.map((step, index) => {
                        const isActive = step.id === currentStep;
                        const isCompleted = steps.findIndex(s => s.id === currentStep) > index;

                        return (
                            <div key={step.id} className="flex items-center">
                                <div
                                    className={`
                    flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-all
                    ${isActive ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : ''}
                    ${isCompleted ? 'text-green-400' : 'text-slate-600'}
                  `}
                                >
                                    {isCompleted && <span>✓</span>}
                                    {step.label}
                                </div>
                                {index < steps.length - 1 && (
                                    <div className="w-4 h-0.5 bg-slate-800 mx-1" />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Trust Badge & Logout */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-slate-400 text-xs bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
                        <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span>Data stays on your device</span>
                    </div>
                    {onLogout && (
                        <button
                            onClick={onLogout}
                            className="text-slate-400 hover:text-white text-sm px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                        >
                            Logout
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
