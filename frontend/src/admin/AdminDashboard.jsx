
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, ShoppingBag, DollarSign, Plus, Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, action }) => (
    <div className="bg-[var(--bg-secondary)] rounded-sm shadow-sm border border-[var(--border-color)] p-6 transition-all hover:border-[var(--accent-gold)] group">
        <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-sm bg-black/40 border border-[var(--border-color)] flex items-center justify-center text-[var(--accent-gold)] group-hover:bg-[var(--accent-gold)] group-hover:text-black transition-colors">
                <Icon size={24} />
            </div>
            {action && (
                <Link to={action.link} className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-[var(--accent-gold)] border border-[var(--border-color)] px-2 py-1 rounded-sm hover:border-[var(--accent-gold)] transition-colors">
                    {action.label}
                </Link>
            )}
        </div>
        <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{title}</p>
            <h3 className="text-2xl font-black text-white font-['Oswald'] tracking-wide">{value}</h3>
        </div>
    </div>
);

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        revenue: 0,
        orders: 0,
        products: 0,
        customers: 0
    });
    const [loading, setLoading] = useState(true);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await fetch(`${API_URL}/admin/stats`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setStats({
                    revenue: data.revenue,
                    orders: data.orders,
                    products: data.products,
                    customers: data.customers
                });
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="h-96 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-[var(--accent-gold)]" />
        </div>
    );

    return (
        <div>
            <div className="mb-8 border-b border-[var(--border-color)] pb-6">
                <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">Command Center</h1>
                <p className="text-gray-500 text-sm tracking-widest uppercase mt-1">System Status: <span className="text-green-500">Operational</span></p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Revenue (Today)"
                    value={`${stats.revenue.toLocaleString()} DZD`}
                    icon={DollarSign}
                    action={{ label: "View All", link: import.meta.env.VITE_ADMIN_REVENUE }}
                />
                <StatCard
                    title="Total Orders"
                    value={stats.orders}
                    icon={ShoppingBag}
                    action={{ label: "View All", link: import.meta.env.VITE_ADMIN_ORDERS }}
                />
                <StatCard
                    title="Products"
                    value={stats.products}
                    icon={TrendingUp}
                    action={{ label: "Manage", link: import.meta.env.VITE_ADMIN_PRODUCTS }}
                />
                <StatCard
                    title="Est. Customers"
                    value={stats.customers}
                    icon={Users}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[var(--bg-secondary)] rounded-sm shadow-sm border border-[var(--border-color)] p-6">
                    <div className="flex justify-between items-center mb-4 border-b border-[var(--border-color)] pb-4">
                        <h2 className="text-lg font-black text-white uppercase tracking-wide font-['Oswald']">System Intelligence</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-[var(--accent-gold)]/5 text-[var(--accent-gold)] rounded-sm text-sm border border-[var(--accent-gold)]/20">
                            <h3 className="font-black uppercase text-xs mb-2 tracking-widest text-[#D4AF37]">Upgrade Log: v3.0 Tactical</h3>
                            <ul className="space-y-2 font-medium text-gray-400">
                                <li className="flex items-center gap-2 text-xs uppercase tracking-wide"><span className="text-[var(--accent-gold)]">✓</span> Automated PDF Invoices</li>
                                <li className="flex items-center gap-2 text-xs uppercase tracking-wide"><span className="text-[var(--accent-gold)]">✓</span> Real-time Stock Alerts</li>
                                <li className="flex items-center gap-2 text-xs uppercase tracking-wide"><span className="text-[var(--accent-gold)]">✓</span> Midnight Report Protocols</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="bg-[var(--bg-secondary)] rounded-sm shadow-sm border border-[var(--border-color)] p-6">
                    <h2 className="text-lg font-black text-white uppercase tracking-wide font-['Oswald'] mb-4 border-b border-[var(--border-color)] pb-4">Rapid Actions</h2>
                    <div className="space-y-3">
                        <Link to={import.meta.env.VITE_ADMIN_PRODUCTS_NEW} className="block w-full text-center py-4 px-4 bg-[var(--accent-gold)] hover:bg-yellow-500 rounded-sm text-black font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                            <Plus size={18} /> Deploy New Product
                        </Link>
                        <Link to={import.meta.env.VITE_ADMIN_SETTINGS} className="block w-full text-center py-4 px-4 bg-transparent hover:bg-white/5 rounded-sm text-gray-400 hover:text-white font-bold uppercase tracking-widest transition-colors border border-[var(--border-color)]">
                            System Configuration
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
