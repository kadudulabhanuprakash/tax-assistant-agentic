import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function SkeletonResults() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <Skeleton width={200} height={32} baseColor="#1e293b" highlightColor="#334155" />
                <Skeleton width={100} height={24} borderRadius={20} baseColor="#1e293b" highlightColor="#334155" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700">
                    <Skeleton width={100} height={16} className="mb-4" baseColor="#1e293b" highlightColor="#334155" />
                    <div className="space-y-3">
                        <Skeleton count={3} height={20} className="mb-2" baseColor="#1e293b" highlightColor="#334155" />
                        <div className="pt-2 border-t border-slate-800">
                            <Skeleton height={28} baseColor="#1e293b" highlightColor="#334155" />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-700">
                    <Skeleton width={150} height={16} className="mb-4" baseColor="#1e293b" highlightColor="#334155" />
                    <div className="space-y-2">
                        <Skeleton count={4} height={40} className="mb-2" baseColor="#1e293b" highlightColor="#334155" />
                    </div>
                </div>
            </div>

            <div className="p-6 rounded-xl border bg-slate-800/50 border-slate-700">
                <Skeleton width={180} height={24} className="mb-6" baseColor="#1e293b" highlightColor="#334155" />
                <Skeleton height={200} baseColor="#1e293b" highlightColor="#334155" />
            </div>
        </div>
    );
}
