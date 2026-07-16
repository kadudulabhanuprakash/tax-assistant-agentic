import React, { useState } from 'react';
import { Lock, User, UserPlus, LogIn } from 'lucide-react';

export default function AuthPage({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        try {
            const endpoint = isLogin ? "/token" : "/register";
            console.log(`Attempting ${isLogin ? 'login' : 'register'} to http://localhost:8000${endpoint}`);

            const res = await fetch(`http://localhost:8000${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData
            });

            console.log(`Response status: ${res.status}`);

            const data = await res.json();
            console.log('Response data:', data);

            if (!res.ok) {
                throw new Error(data.detail || "Authentication Failed");
            }

            if (isLogin) {
                // Save Token
                localStorage.setItem("tax_assistant_token", data.access_token);
                onLogin(data.access_token);
            } else {
                setMessage("Registration Successful! Please Login.");
                setIsLogin(true);
                setPassword("");
            }

        } catch (err) {
            console.error('Auth error:', err);
            setMessage(err.message || "Failed to connect to server. Please check if backend is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-8 rounded-2xl shadow-2xl">

                <div className="text-center mb-8">
                    <div className="bg-blue-600/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-8 h-8 text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                        {isLogin ? "Welcome Back" : "Create Account"}
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Secure AI Tax Analysis
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1 uppercase">Username</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="Enter your username"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1 uppercase">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`text-center text-sm p-2 rounded ${message.includes("Success") ? "text-green-400 bg-green-900/20" : "text-red-400 bg-red-900/20"}`}>
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 group"
                    >
                        {loading ? "Processing..." : (
                            isLogin ? <>Login <LogIn className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                                : <>Register <UserPlus className="w-4 h-4" /></>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => { setIsLogin(!isLogin); setMessage(""); }}
                        className="text-slate-400 hover:text-white text-sm"
                    >
                        {isLogin ? "Need an account? Sign Up" : "Already have an account? Login"}
                    </button>
                </div>

            </div>
        </div>
    );
}
