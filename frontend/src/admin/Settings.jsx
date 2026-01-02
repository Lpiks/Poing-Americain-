
import React from 'react';
import { Shield, Settings as SettingsIcon, Save, Lock } from 'lucide-react';

const Settings = () => {
    return (
        <div className="min-h-screen bg-[var(--bg-primary)] p-4 lg:p-8 relative overflow-hidden">
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-8 border-b border-[var(--border-color)] pb-6">
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-sm text-[var(--accent-gold)]">
                        <SettingsIcon size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">System Configuration</h1>
                        <p className="text-gray-500 uppercase tracking-widest text-xs mt-1">Manage security protocols and global parameters</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Security Section */}
                    <div className="bg-[var(--bg-secondary)] rounded-sm shadow-xl border border-[var(--border-color)] p-6 relative overflow-hidden group hover:border-[var(--accent-gold)]/50 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Shield size={100} className="text-[var(--accent-gold)]" />
                        </div>

                        <h2 className="text-sm font-black text-[var(--accent-gold)] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                            <Lock size={16} />
                            Security Clearance
                        </h2>

                        <form className="space-y-6 relative z-10">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Current Access Code</label>
                                <input type="password" className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-mono text-sm tracking-widest transition-colors" placeholder="••••••••" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">New Access Code</label>
                                <input type="password" className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-mono text-sm tracking-widest transition-colors" placeholder="••••••••" />
                            </div>
                            <button type="button" className="w-full py-3 bg-[var(--accent-gold)] hover:bg-yellow-500 text-black font-black uppercase tracking-widest text-xs rounded-sm shadow-lg hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all flex items-center justify-center gap-2">
                                <Save size={16} />
                                Update Credentials
                            </button>
                        </form>
                    </div>

                    {/* Store Config Section */}
                    <div className="bg-[var(--bg-secondary)] rounded-sm shadow-xl border border-[var(--border-color)] p-6">
                        <h2 className="text-sm font-black text-[var(--accent-gold)] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                            <SettingsIcon size={16} />
                            Global Parameters
                        </h2>
                        <div className="space-y-6">
                            <div className="p-4 bg-black/30 border border-[var(--border-color)] rounded-sm">
                                <h3 className="text-white font-bold text-sm uppercase mb-2">Store Status</h3>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    <span className="text-green-500 text-xs font-mono uppercase">Operational</span>
                                </div>
                            </div>

                            <p className="text-gray-500 text-xs font-mono leading-relaxed">
                                // SYSTEM NOTE:<br />
                                Global configuration modifications require Level 5 clearance. currency settings are locked to DZD (Algerian Dinar) by hardcoded protocol. Language direction auto-detects based on user locale.
                            </p>

                            <button type="button" className="w-full py-3 border border-[var(--border-color)] hover:border-red-500 text-gray-400 hover:text-red-500 font-bold uppercase tracking-widest text-xs rounded-sm transition-all">
                                Purge Cache
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
