import React, { useState, useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';

export default function ConsentBanner() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consented = localStorage.getItem('data_consent');
        if (!consented) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('data_consent', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-2xl z-[100] animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="flex items-start gap-4">
                <div className="bg-green-500/10 p-2 rounded-lg">
                    <ShieldCheck className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex-1">
                    <h4 className="font-semibold text-white mb-1">Your Data is Secure</h4>
                    <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                        We process all documents locally or in strict confidence. No data is shared with third parties.
                        By using this tool, you agree to our terms.
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={handleAccept}
                            className="bg-green-600 hover:bg-green-500 text-white text-xs px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            I Understand
                        </button>
                    </div>
                </div>
                <button
                    onClick={handleAccept}
                    className="text-slate-500 hover:text-white"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
