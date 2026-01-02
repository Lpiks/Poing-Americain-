
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('userToken', data.token);
                navigate(import.meta.env.VITE_ADMIN_DASHBOARD);
            } else {
                setError(data.message || 'Verification failed. Please check credentials.');
            }
        } catch (err) {
            setError('System synchronization failed. Verify connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-950">
            {/* Animated Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

            <div className="w-full max-w-md relative z-10 px-6">
                {/* Branding / Icon */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 bg-[var(--accent-gold)] rounded-sm flex items-center justify-center shadow-lg mb-4 hover:rotate-45 transition-transform duration-500">
                        <ShieldCheck className="text-black w-10 h-10" />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase font-['Oswald']">Poing <span className="text-[var(--accent-gold)]">Control</span></h1>
                    <p className="text-slate-400 text-sm mt-2 font-medium tracking-widest uppercase">Restricted Access</p>
                </div>

                <div className="bg-black/40 backdrop-blur-xl p-8 rounded-sm border border-[var(--accent-gold)] shadow-[0_0_30px_rgba(212,175,55,0.1)]">
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-sm text-red-400 text-sm text-center font-bold animate-shake uppercase tracking-wider">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-[var(--accent-gold)] uppercase tracking-widest ml-1">Command ID (Email)</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-[var(--accent-gold)]" size={18} />
                                <input
                                    type="email"
                                    className="w-full bg-slate-900/80 border border-slate-700 text-white pl-12 pr-4 py-3.5 rounded-sm outline-none focus:border-[var(--accent-gold)]/80 focus:ring-1 focus:ring-[var(--accent-gold)]/50 transition-all placeholder:text-slate-600"
                                    placeholder="admin@poingamerique.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-[var(--accent-gold)] uppercase tracking-widest ml-1">Security Key</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-[var(--accent-gold)]" size={18} />
                                <input
                                    type="password"
                                    className="w-full bg-slate-900/80 border border-slate-700 text-white pl-12 pr-4 py-3.5 rounded-sm outline-none focus:border-[var(--accent-gold)]/80 focus:ring-1 focus:ring-[var(--accent-gold)]/50 transition-all placeholder:text-slate-600"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[var(--accent-gold)] hover:bg-yellow-500 text-black font-black py-4 rounded-sm shadow-lg shadow-yellow-500/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group flex items-center justify-center gap-2 uppercase tracking-widest"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Authentificate
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="mt-10 text-center text-slate-600 text-xs font-medium uppercase tracking-[0.3em]">
                    &copy; 2025 Poing Amerique &bull; System Secure
                </p>
            </div>

            {/* Aesthetic Background Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        </div>
    );
};

export default AdminLogin;
