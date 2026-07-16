import React, { useState, useEffect } from 'react';
import { X, CheckCircle, ArrowRight } from 'lucide-react';

export default function OnboardingWizard() {
    const [isVisible, setIsVisible] = useState(false);
    const [step, setStep] = useState(0);

    const steps = [
        {
            title: "Welcome to TaxAssistant AI",
            desc: "Simplify your tax filing with AI-powered analysis and optimization.",
            icon: "👋"
        },
        {
            title: "Upload Documents",
            desc: "Securely upload your Form 16, Salary Slips, or Bank Statements.",
            icon: "📂"
        },
        {
            title: "Verify & Optimize",
            desc: "Review extracted data and get personalized tax-saving suggestions.",
            icon: "⚡"
        },
        {
            title: "Data Privacy",
            desc: "Your data is processed locally and stays on your device.",
            icon: "🔒"
        }
    ];

    useEffect(() => {
        const hasOnboarded = localStorage.getItem('has_seen_onboarding');
        if (!hasOnboarded) {
            setIsVisible(true);
        }
    }, []);

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
        } else {
            handleClose();
        }
    };

    const handleClose = () => {
        localStorage.setItem('has_seen_onboarding', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">

                {/* Progress Bar */}
                <div className="h-1 bg-slate-800 w-full">
                    <div
                        className="h-full bg-blue-500 transition-all duration-300"
                        style={{ width: `${((step + 1) / steps.length) * 100}%` }}
                    />
                </div>

                <div className="p-8 text-center">
                    <div className="text-6xl mb-6 animate-bounce">
                        {steps[step].icon}
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-4">
                        {steps[step].title}
                    </h2>

                    <p className="text-slate-400 mb-8 leading-relaxed">
                        {steps[step].desc}
                    </p>

                    <button
                        onClick={handleNext}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {step === steps.length - 1 ? (
                            <>Get Started <CheckCircle className="w-5 h-5" /></>
                        ) : (
                            <>Next <ArrowRight className="w-5 h-5" /></>
                        )}
                    </button>

                    <button
                        onClick={handleClose}
                        className="mt-4 text-sm text-slate-500 hover:text-slate-300"
                    >
                        Skip Tour
                    </button>
                </div>

                {/* Dots Indicator */}
                <div className="p-4 bg-slate-950/50 flex justify-center gap-2">
                    {steps.map((_, i) => (
                        <div
                            key={i}
                            className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-blue-500' : 'bg-slate-700'}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
