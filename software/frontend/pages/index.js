import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';
import UploadWizard from '../components/UploadWizard';
import SkeletonResults from '../components/SkeletonResults';
import OnboardingWizard from '../components/OnboardingWizard';
import ErrorDisplay from '../components/ErrorDisplay';
import ConsentBanner from '../components/ConsentBanner';
import AuthPage from '../components/AuthPage';
import TopBar from '../components/TopBar';
import VerificationScreen from '../components/VerificationScreen';
import AnalysisDashboard from '../components/AnalysisDashboard';
import OptimizationPlan from '../components/OptimizationPlan';
import EducationZone from '../components/EducationZone';
import ChatInterface from '../components/ChatInterface';

export default function Dashboard() {
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Global Flow State
    const [currentStep, setCurrentStep] = useState('upload'); // upload | verify | compare | optimize
    const [status, setStatus] = useState('idle'); // idle | processing | waiting_verification | completed | failed
    const [uploadKey, setUploadKey] = useState(0); // Key to force re-render/reset of UploadWizard

    const [currentJobId, setCurrentJobId] = useState(null);
    const [extractedData, setExtractedData] = useState(null); // For Verification Step
    const [results, setResults] = useState(null); // For Result Step
    const [errorMsg, setErrorMsg] = useState("");
    const [progressStep, setProgressStep] = useState("Initializing...");

    useEffect(() => {
        const stored = localStorage.getItem("tax_assistant_token");
        if (stored) {
            // Validate token by making a test request
            fetch('http://localhost:8000/health', {
                headers: { "Authorization": `Bearer ${stored}` }
            })
                .then(res => {
                    if (res.ok) {
                        setToken(stored);
                    } else {
                        // Token is invalid, clear it
                        console.log('Invalid token, clearing...');
                        localStorage.removeItem("tax_assistant_token");
                        setToken(null);
                    }
                    setIsLoading(false);
                })
                .catch(() => {
                    setIsLoading(false);
                    setToken(stored); // Keep token even if backend is down
                });
        } else {
            setIsLoading(false);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("tax_assistant_token");
        setToken(null);
        setStatus('idle');
        setResults(null);
    };

    if (isLoading) {
        return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500">Loading...</div>;
    }

    if (!token) {
        return <AuthPage onLogin={(t) => {
            setToken(t);
            localStorage.setItem("tax_assistant_token", t);
        }} />;
    }

    // --- Actions ---

    const handleUploadStart = (jobId) => {
        setCurrentJobId(jobId);
        setStatus('processing');
        setProgressStep("Uploading & OCR...");
        connectWebSocket(jobId);
    };

    const handleVerificationSubmit = async (verifiedData) => {
        setStatus('processing');
        setProgressStep("Calculating & Optimizing...");

        try {
            const res = await fetch(`http://localhost:8000/submit-verified-data/${currentJobId}`, {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(verifiedData)
            });
            const data = await res.json();

            if (data.status === 'COMPLETED') {
                setResults(data.results);
                setStatus('completed');
                setCurrentStep('compare'); // Move to comparison immediately
            } else {
                setStatus('failed');
                setErrorMsg(data.detail || "Calculation failed");
            }
        } catch (e) {
            setStatus('failed');
            setErrorMsg(e.message);
        }
    };

    // --- WebSocket ---

    const connectWebSocket = (id) => {
        const ws = new WebSocket(`ws://localhost:8000/ws/${id}`);

        ws.onopen = () => console.log("WS Connected");

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.status === 'waiting_verification') {
                setExtractedData(data.extracted_data);
                setStatus('waiting_verification');
                setCurrentStep('verify');
            } else if (data.status === 'completed') {
                // If it auto-completes without verification (shouldn't happen with new flow, but safe fallback)
                setResults(data.results);
                setStatus('completed');
                setCurrentStep('compare');
            } else if (data.status === 'failed') {
                setStatus('failed');
                setErrorMsg(data.error);
                ws.close();
            } else if (data.status === 'processing') {
                setProgressStep(data.step || "Processing...");
            }
        };

        ws.onerror = (e) => {
            console.error("WS Error", e);
            toast.error("Real-time updates failed. Retrying...");
        };
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
            <ConsentBanner />
            <OnboardingWizard />

            <TopBar currentStep={currentStep} onLogout={handleLogout} />

            <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Main Content Area */}
                <div className="lg:col-span-8 space-y-8 min-h-[600px]">

                    {/* 1. Upload Step */}
                    {status === 'idle' && (
                        <div className="max-w-2xl mx-auto pt-10">
                            <div className="text-center mb-10">
                                <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent mb-3">
                                    File Your Taxes with Confidence
                                </h2>
                                <p className="text-slate-400">Upload your documents and let AI handle the math.</p>
                            </div>
                            <UploadWizard key={uploadKey} token={token} onUploadComplete={handleUploadStart} />
                        </div>
                    )}

                    {/* 2. Loading State */}
                    {status === 'processing' && (
                        <div className="relative pt-20">
                            <SkeletonResults />
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-xl">
                                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                                <h3 className="text-xl font-semibold mb-2 text-white">Analyzing Documents...</h3>
                                <div className="text-blue-400 font-mono text-sm animate-pulse">{progressStep}</div>
                            </div>
                        </div>
                    )}

                    {/* 3. Verification Step */}
                    {status === 'waiting_verification' && extractedData && (
                        <VerificationScreen
                            extractedData={extractedData}
                            onConfirm={handleVerificationSubmit}
                            onCancel={() => {
                                setStatus('idle');
                                setCurrentStep('upload');
                                setUploadKey(k => k + 1); // Reset Upload Wizard
                            }}
                            isProcessing={status === 'processing'}
                        />
                    )}

                    {/* 4. Results & Optimization (Compare -> Optimize) */}
                    {status === 'completed' && results && (
                        <div>
                            <AnalysisDashboard results={results} />
                            <OptimizationPlan suggestions={results.suggestions} />

                            <div className="mt-12 text-center pb-20">
                                <button
                                    onClick={() => {
                                        setStatus('idle');
                                        setCurrentStep('upload');
                                        setResults(null);
                                        setUploadKey(k => k + 1);
                                    }}
                                    className="text-slate-500 hover:text-white underline transition-colors"
                                >
                                    Start New Analysis
                                </button>
                            </div>
                        </div>
                    )}

                    {status === 'failed' && (
                        <ErrorDisplay error={errorMsg} onRetry={() => {
                            setStatus('idle');
                            setUploadKey(k => k + 1);
                        }} />
                    )}

                    <EducationZone />
                </div>

                {/* Right Panel: Chat & Context */}
                <div className="lg:col-span-4 pl-4 hidden lg:block">
                    <div className="sticky top-24 border-l border-slate-800 pl-8 h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
                        <ChatInterface token={token} context={status} />
                    </div>
                </div>
            </div>
        </div>
    );
}
