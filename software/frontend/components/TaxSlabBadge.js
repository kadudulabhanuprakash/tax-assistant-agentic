import React, { useState, useEffect } from 'react';
import { Info, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TaxSlabBadge({ token }) {
    const [slabInfo, setSlabInfo] = useState(null);
    const [updateStatus, setUpdateStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        fetchSlabVersion();
    }, [token]);

    const fetchSlabVersion = async () => {
        if (!token) return;

        try {
            const res = await fetch('http://localhost:8000/tax-slabs/version', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setSlabInfo(data);
            }
        } catch (err) {
            console.error('Failed to fetch tax slab version:', err);
        }
    };

    const checkForUpdates = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/tax-slabs/check-updates', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setUpdateStatus(data);

                if (data.is_outdated) {
                    toast.error(`Update available: ${data.latest_version}`, {
                        duration: 5000,
                        icon: '⚠️'
                    });
                } else {
                    toast.success('Tax slabs are up to date!', {
                        icon: '✅'
                    });
                }
            }
        } catch (err) {
            toast.error('Failed to check for updates');
        } finally {
            setLoading(false);
        }
    };

    if (!slabInfo) return null;

    return (
        <div className="relative">
            <div
                className="flex items-center gap-2 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-800 transition-colors"
                onClick={() => setShowDetails(!showDetails)}
            >
                <Info className="w-4 h-4 text-blue-400" />
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400">Tax Slabs</span>
                    <span className="text-sm font-semibold text-white">{slabInfo.version}</span>
                </div>
                {updateStatus?.is_outdated && (
                    <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
                )}
                {updateStatus && !updateStatus.is_outdated && (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                )}
            </div>

            {/* Details Dropdown */}
            {showDetails && (
                <div className="absolute top-full mt-2 right-0 bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-2xl z-50 w-80 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="space-y-3">
                        <div>
                            <h4 className="text-sm font-semibold text-white mb-2">Tax Slab Information</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Current Version:</span>
                                    <span className="text-white font-mono">{slabInfo.version}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Last Updated:</span>
                                    <span className="text-white font-mono">{slabInfo.last_updated}</span>
                                </div>
                                {updateStatus && (
                                    <>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Latest Version:</span>
                                            <span className="text-white font-mono">{updateStatus.latest_version}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Status:</span>
                                            <span className={`font-semibold ${updateStatus.is_outdated ? 'text-amber-400' : 'text-green-400'
                                                }`}>
                                                {updateStatus.message}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                checkForUpdates();
                            }}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            <span className="text-sm font-semibold">
                                {loading ? 'Checking...' : 'Check for Updates'}
                            </span>
                        </button>

                        <div className="pt-3 border-t border-slate-700">
                            <p className="text-xs text-slate-400">
                                Tax calculations are based on the {slabInfo.version} tax slabs as per Indian Income Tax Act.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Backdrop to close dropdown */}
            {showDetails && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowDetails(false)}
                />
            )}
        </div>
    );
}
