
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, ShoppingBag, DollarSign, Plus, Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, bg, trend, action }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center ${color}`}>
                <Icon size={24} />
            </div>
            {action && (
                <Link to={action.link} className="text-xs font-semibold text-gray-500 hover:text-blue-600 bg-gray-50 px-2 py-1 rounded">
                    {action.label}
                </Link>
            )}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            {trend && <p className="text-xs text-green-600 mt-2 font-medium">{trend}</p>}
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
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        </div>
    );

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Revenue (Today)"
                    value={`${stats.revenue.toLocaleString()} DZD`}
                    icon={DollarSign}
                    color="text-green-600"
                    bg="bg-green-50"
                    action={{ label: "View All", link: import.meta.env.VITE_ADMIN_REVENUE }}
                />
                <StatCard
                    title="Total Orders"
                    value={stats.orders}
                    icon={ShoppingBag}
                    color="text-blue-600"
                    bg="bg-blue-50"
                    trend={`${stats.orders} total`}
                    action={{ label: "View All", link: import.meta.env.VITE_ADMIN_ORDERS }}
                />
                <StatCard
                    title="Products"
                    value={stats.products}
                    icon={TrendingUp}
                    color="text-purple-600"
                    bg="bg-purple-50"
                    action={{ label: "Manage", link: import.meta.env.VITE_ADMIN_PRODUCTS }}
                />
                <StatCard
                    title="Estimated Customers"
                    value={stats.customers}
                    icon={Users}
                    color="text-orange-600"
                    bg="bg-orange-50"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-900">Information</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-blue-50 text-blue-800 rounded-xl text-sm border border-blue-100">
                            <h3 className="font-black uppercase text-xs mb-2 tracking-widest text-blue-600">New Today: Order Management Pro</h3>
                            <ul className="space-y-2 font-medium">
                                <li className="flex items-center gap-2">✅ Professional PDF Invoices & Daily Manifests</li>
                                <li className="flex items-center gap-2">✅ Instant Email Alerts (New Orders & Confirmations)</li>
                                <li className="flex items-center gap-2">✅ Advanced Search & Order Time Tracking</li>
                                <li className="flex items-center gap-2">✅ Automated Midnight Daily Sales Reports</li>
                            </ul>
                        </div>
                        <div className="p-4 bg-purple-50 text-purple-800 rounded-xl text-sm border border-purple-100">
                            <span className="font-bold">Pro Tip:</span> In the <Link to={import.meta.env.VITE_ADMIN_ORDERS} className="underline font-black">Order List</Link>, you can now search by #ID suffix (like #B5ADB7) for instant lookup!
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <Link to={import.meta.env.VITE_ADMIN_PRODUCTS_NEW} className="block w-full text-center py-3 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-bold transition-all flex items-center justify-center gap-2">
                            <Plus size={18} /> Add New Product
                        </Link>
                        <Link to={import.meta.env.VITE_ADMIN_SETTINGS} className="block w-full text-center py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 font-medium transition-colors border border-gray-200">
                            System Settings
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
