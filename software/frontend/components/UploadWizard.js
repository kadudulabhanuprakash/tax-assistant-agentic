import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, FileText, CheckCircle2, X, ShieldCheck } from 'lucide-react';

export default function UploadWizard({ onUploadComplete, token }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [primaryJobId, setPrimaryJobId] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState([]);

    const handleFile = async (e, type) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setLoading(true);
        const uploadPromises = files.map(async (file) => {
            const formData = new FormData();
            formData.append("file", file);

            try {
                console.log(`Uploading ${file.name} to /upload/${type === 'bank' ? 'bank' : 'form16'}`);

                const res = await fetch(
                    `http://localhost:8000/upload/${type === 'bank' ? 'bank' : 'form16'}`,
                    {
                        method: 'POST',
                        headers: { "Authorization": `Bearer ${token}` },
                        body: formData
                    }
                );

                console.log(`Response status: ${res.status}`);

                if (!res.ok) {
                    const errorText = await res.text();
                    console.error('Upload error response:', errorText);
                    throw new Error(`Server error: ${res.status} - ${errorText}`);
                }

                const data = await res.json();
                console.log('Upload response:', data);

                if (data.job_id) {
                    toast.success(`${file.name} uploaded successfully!`);
                    return {
                        name: file.name,
                        jobId: data.job_id,
                        type: type,
                        status: 'success'
                    };
                } else {
                    throw new Error(data.detail || 'No job_id returned');
                }
            } catch (err) {
                console.error('Upload error:', err);
                toast.error(`Upload failed: ${err.message}`);
                return {
                    name: file.name,
                    type: type,
                    status: 'failed',
                    error: err.message
                };
            }
        });

        try {
            const results = await Promise.all(uploadPromises);
            const successfulUploads = results.filter(r => r && r.status === 'success');

            setUploadedFiles(prev => [...prev, ...results.filter(r => r)]);

            if (successfulUploads.length > 0) {
                if (step === 1) {
                    setPrimaryJobId(successfulUploads[0].jobId);
                    toast.success("Income proof uploaded!");
                    setStep(2);
                } else {
                    toast.success("Supporting docs added!");
                }
            }
        } finally {
            setLoading(false);
        }
    };

    const removeFile = (index) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const FileList = () => (
        <div className="space-y-2 mt-4 max-h-40 overflow-y-auto custom-scrollbar">
            {uploadedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-900/50 p-2.5 rounded-lg border border-slate-700/50">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {file.status === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                        ) : (
                            <X className="w-4 h-4 text-red-400 flex-shrink-0" />
                        )}
                        <span className="text-sm text-slate-300 truncate">{file.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider ${file.type === 'form16' ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'
                            }`}>
                            {file.type === 'form16' ? 'Income Info' : 'Support Doc'}
                        </span>
                    </div>
                    <button onClick={() => removeFile(idx)} className="p-1 hover:text-white text-slate-500 transition-colors">
                        <X className="w-3 h-3" />
                    </button>
                </div>
            ))}
        </div>
    );

    return (
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden relative">
            {/* Steps Progress (Internal to Card) */}
            <div className="flex border-b border-slate-700 bg-slate-800/50">
                <div className={`flex-1 p-3 text-center text-sm font-medium transition-colors ${step === 1 ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-400/5' : 'text-slate-500'}`}>
                    1. Income Proof
                </div>
                <div className={`flex-1 p-3 text-center text-sm font-medium transition-colors ${step === 2 ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-400/5' : 'text-slate-500'}`}>
                    2. Supporting Docs
                </div>
            </div>

            <div className="p-8">
                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-white mb-2">Upload Income Proof</h3>
                            <p className="text-slate-400 text-sm">Form 16 or Salary Slip (Required)</p>
                        </div>

                        <label className={`
                            relative border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all group
                            ${loading ? 'border-slate-600 bg-slate-900/50 opacity-50 cursor-not-allowed' : 'border-slate-600 hover:border-blue-500 hover:bg-slate-900/80'}
                        `}>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => handleFile(e, 'form16')}
                                disabled={loading}
                                className="hidden"
                            />
                            <div className="bg-slate-700/50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                                <Upload className="w-8 h-8 text-blue-400" />
                            </div>
                            <span className="font-medium text-slate-200">Click to Upload</span>
                            <span className="text-xs text-slate-500 mt-2">PDF, JPG, PNG supported</span>
                        </label>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-white mb-2">Add Supporting Documents</h3>
                            <p className="text-slate-400 text-sm">Bank Statements, Insurance, Investments (Optional)</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="border border-slate-700 bg-slate-900/30 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-slate-300 mb-2">Why upload these?</h4>
                                <ul className="text-xs text-slate-400 space-y-2">
                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5" /> Detect hidden transfers</li>
                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5" /> Find insurance premiums</li>
                                    <li className="flex items-start gap-2"><CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5" /> Track rent payments</li>
                                </ul>
                            </div>

                            <label className={`
                                border-2 border-dashed border-slate-600 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-slate-900/50 transition-all
                                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                            `}>
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => handleFile(e, 'bank')}
                                    disabled={loading}
                                    className="hidden"
                                />
                                <Upload className="w-6 h-6 text-purple-400 mb-2" />
                                <span className="text-sm text-slate-300">Add Files</span>
                            </label>
                        </div>
                    </div>
                )}

                {uploadedFiles.length > 0 && <FileList />}

                {/* Footer Controls */}
                {step === 2 && (
                    <div className="mt-8 pt-6 border-t border-slate-700 flex justify-between items-center animate-in fade-in">
                        <span className="text-xs text-slate-500">{uploadedFiles.length} document(s) ready</span>
                        <div className="flex gap-4">
                            {/* Only show Skip if we have at least the primary file (which we enforce by moving to step 2) */}
                            <button
                                onClick={() => onUploadComplete(primaryJobId)}
                                className="text-slate-400 hover:text-white text-sm px-4 py-2 transition-colors"
                            >
                                Skip this step
                            </button>
                            <button
                                onClick={() => onUploadComplete(primaryJobId)}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                            >
                                Analyze All →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
