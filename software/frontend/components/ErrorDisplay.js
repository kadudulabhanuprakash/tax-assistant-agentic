import React from 'react';
import { AlertCircle, FileText, RefreshCcw } from 'lucide-react';

const ERROR_SOLUTIONS = {
    "default": {
        title: "Analysis Failed",
        suggestion: "Something went wrong while processing your document.",
        action: "Try uploading again or check if the backend is running."
    },
    "ocr": {
        title: "Could Not Read Document",
        suggestion: "The text in your PDF or image appears blurry or unreadable.",
        action: "Please upload a clearer version or a native PDF (not scanned)."
    },
    "format": {
        title: "Unsupported Format",
        suggestion: "We currently support PDF files and standard image formats.",
        action: "Please convert your file to PDF."
    },
    "api": {
        title: "Service Unavailable",
        suggestion: "We couldn't connect to the AI service.",
        action: "Check your internet connection or try again later."
    }
};

const ErrorDisplay = ({ error, onRetry }) => {
    // Simple heuristic to categorize error
    let errorType = "default";
    const errStr = (error || "").toLowerCase();

    if (errStr.includes("ocr") || errStr.includes("scanned") || errStr.includes("extract")) {
        errorType = "ocr";
    } else if (errStr.includes("format") || errStr.includes("type")) {
        errorType = "format";
    } else if (errStr.includes("connect") || errStr.includes("api") || errStr.includes("fetch")) {
        errorType = "api";
    }

    const content = ERROR_SOLUTIONS[errorType];

    return (
        <div className="bg-red-950/30 border border-red-500/50 p-6 rounded-xl text-center max-w-lg mx-auto animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-red-900/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                <AlertCircle className="w-8 h-8 text-red-400" />
            </div>

            <h3 className="text-xl font-bold text-red-200 mb-2">{content.title}</h3>
            <p className="text-red-300/80 mb-6">{content.suggestion} <br /> <span className="text-red-300 font-medium">{content.action}</span></p>

            <div className="flex justify-center gap-4">
                <button
                    onClick={onRetry}
                    className="flex items-center gap-2 px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors shadow-lg shadow-red-900/20"
                >
                    <RefreshCcw className="w-4 h-4" />
                    Try Again
                </button>

                {errorType === "ocr" && (
                    <a
                        href="/sample_bank_statement.pdf"
                        download
                        className="flex items-center gap-2 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
                    >
                        <FileText className="w-4 h-4" />
                        Download Sample
                    </a>
                )}
            </div>

            {/* Raw Error Details (Collapsible could be added here) */}
            <div className="mt-6 pt-4 border-t border-red-500/20 text-xs text-red-400/50 font-mono">
                Error ID: {error || "Unknown Error"}
            </div>
        </div>
    );
};

export default ErrorDisplay;
