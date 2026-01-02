
import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar, BarChart3, ChevronRight, Loader2, ArrowLeft, Package, X, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';

const RevenueAnalytics = () => {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState(null); // { value: '2025-01', type: 'month' }
    const [filters, setFilters] = useState({ day: '', month: '', year: '' });
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ordersRes, productsRes] = await Promise.all([
                    fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${API_URL}/products`) // Public route usually, or add auth if needed
                ]);

                if (ordersRes.ok) {
                    const data = await ordersRes.json();
                    setOrders(data.filter(o => o.status === 'confirmed' || o.status === 'delivered'));
                }

                if (productsRes.ok) {
                    const data = await productsRes.json();
                    setProducts(data);
                }
            } catch (error) {
                console.error("Error fetching revenue data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const groupBy = (type) => {
        const groups = {};
        orders.forEach(order => {
            const date = new Date(order.createdAt);
            let key;
            if (type === 'day') key = date.toLocaleDateString('en-CA');
            if (type === 'month') key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            if (type === 'year') key = date.getFullYear().toString();

            if (!groups[key]) groups[key] = 0;
            groups[key] += order.totalAmount || 0;
        });

        let result = Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));

        // Apply Filters
        if (filters[type]) {
            result = result.filter(([key]) => {
                let searchTarget = key;
                const query = filters[type].toLowerCase();

                // For 'day' view (YYYY-MM-DD):
                // If query contains '-', assume user is typing a specific date (e.g. 2025-12-25 or 12-25) -> Search Full String
                // If query is simple (e.g. '25'), exclude year to avoid matching '2025' -> Search MM-DD
                if ((type === 'day' || type === 'month') && !query.includes('-')) {
                    searchTarget = key.split('-').slice(1).join('-'); // MM-DD or MM
                }

                return searchTarget.toLowerCase().includes(query);
            });
        }

        return result;
    };

    const getProductBreakdown = (periodValue, periodType) => {
        const breakdown = {};

        orders.filter(order => {
            const date = new Date(order.createdAt);
            if (periodType === 'day') return date.toLocaleDateString('en-CA') === periodValue;
            if (periodType === 'month') return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}` === periodValue;
            if (periodType === 'year') return date.getFullYear().toString() === periodValue;
            return false;
        }).forEach(order => {
            order.cartItems.forEach(item => {
                // Group by Name to ensure products with different IDs but same name are merged
                const key = item.name;

                // Find product to get image
                // 1. Try matching by ID (Robust string comparison)
                // 2. Fallback: Match by Name (in case ID is missing or changed)
                const product = products.find(p =>
                    String(p._id) === String(item.productId) ||
                    String(p.id) === String(item.productId) ||
                    p.name === item.name
                );

                const image = product?.images?.[0] || item.image || null;

                if (!breakdown[key]) {
                    breakdown[key] = {
                        name: item.name,
                        quantity: 0,
                        revenue: 0,
                        image: image
                    };
                }
                breakdown[key].quantity += item.quantity;
                breakdown[key].revenue += (item.price * item.quantity);
            });
        });

        return Object.values(breakdown).sort((a, b) => b.revenue - a.revenue);
    };

    const handleDownloadPDF = async () => {
        if (!selectedPeriod) return;

        const { value, type } = selectedPeriod;

        // Show loading toast if needed, here simple fetch
        try {
            const res = await fetch(`${API_URL}/admin/revenue/export-pdf?type=${type}&value=${value}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Revenue_${type}_${value}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
            } else {
                console.error("Failed to download PDF");
            }
        } catch (error) {
            console.error("Error downloading PDF:", error);
        }
    };

    if (loading) return (
        <div className="h-96 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        </div>
    );

    const breakdownData = selectedPeriod ? getProductBreakdown(selectedPeriod.value, selectedPeriod.type) : [];

    return (
        <div className="min-h-screen bg-gray-50 p-8 relative overflow-hidden">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8 flex items-center gap-4">
                    <Link to={import.meta.env.VITE_ADMIN_DASHBOARD} className="p-2 bg-white rounded-lg border border-gray-200 text-gray-400 hover:text-blue-600 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Revenue Analytics</h1>
                        <p className="text-gray-500 text-sm font-medium">Click on any period to see product breakdown</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Yearly Breakdown */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-3">
                                <BarChart3 className="text-purple-600" size={20} />
                                <h2 className="text-lg font-bold text-gray-800 uppercase tracking-wider text-sm">By Year</h2>
                            </div>
                            <input
                                type="text"
                                placeholder="Year..."
                                className="w-24 px-2 py-1 text-xs bg-white border border-gray-200 rounded-md outline-none focus:ring-2 focus:ring-purple-200 transition-all font-medium"
                                value={filters.year}
                                onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
                            />
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
                            {groupBy('year').map(([year, total]) => (
                                <button
                                    key={year}
                                    onClick={() => setSelectedPeriod({ value: year, type: 'year' })}
                                    className={`w-full flex justify-between items-center p-4 hover:bg-purple-50 transition-all group ${selectedPeriod?.value === year ? 'bg-purple-50 ring-2 ring-purple-200 ring-inset' : ''}`}
                                >
                                    <span className="font-bold text-gray-600 group-hover:text-purple-700">{year}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-purple-600">{total.toLocaleString()} DZD</span>
                                        <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-400" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Monthly Breakdown */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-3">
                                <Calendar className="text-blue-600" size={20} />
                                <h2 className="text-lg font-bold text-gray-800 uppercase tracking-wider text-sm">By Month</h2>
                            </div>
                            <input
                                type="text"
                                placeholder="Month..."
                                className="w-24 px-2 py-1 text-xs bg-white border border-gray-200 rounded-md outline-none focus:ring-2 focus:ring-blue-200 transition-all font-medium"
                                value={filters.month}
                                onChange={(e) => setFilters(prev => ({ ...prev, month: e.target.value }))}
                            />
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden max-h-[600px] overflow-y-auto divide-y divide-gray-50">
                            {groupBy('month').map(([month, total]) => (
                                <button
                                    key={month}
                                    onClick={() => setSelectedPeriod({ value: month, type: 'month' })}
                                    className={`w-full flex justify-between items-center p-4 hover:bg-blue-50 transition-all group ${selectedPeriod?.value === month ? 'bg-blue-50 ring-2 ring-blue-200 ring-inset' : ''}`}
                                >
                                    <span className="font-bold text-gray-600 group-hover:text-blue-700">{month}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-blue-600">{total.toLocaleString()} DZD</span>
                                        <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-400" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Daily Breakdown */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="text-green-600" size={20} />
                                <h2 className="text-lg font-bold text-gray-800 uppercase tracking-wider text-sm">By Day</h2>
                            </div>
                            <input
                                type="text"
                                placeholder="Date..."
                                className="w-24 px-2 py-1 text-xs bg-white border border-gray-200 rounded-md outline-none focus:ring-2 focus:ring-green-200 transition-all font-medium"
                                value={filters.day}
                                onChange={(e) => setFilters(prev => ({ ...prev, day: e.target.value }))}
                            />
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden max-h-[600px] overflow-y-auto divide-y divide-gray-50">
                            {groupBy('day').slice(0, 31).map(([day, total]) => (
                                <button
                                    key={day}
                                    onClick={() => setSelectedPeriod({ value: day, type: 'day' })}
                                    className={`w-full flex justify-between items-center p-4 hover:bg-green-50 transition-all group ${selectedPeriod?.value === day ? 'bg-green-50 ring-2 ring-green-200 ring-inset' : ''}`}
                                >
                                    <span className="font-bold text-gray-600 group-hover:text-green-700">{day}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-green-600">{total.toLocaleString()} DZD</span>
                                        <ChevronRight size={16} className="text-gray-300 group-hover:text-green-400" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Drill-down Side Panel Overlay */}
            {selectedPeriod && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end transition-all duration-300"
                    onClick={() => setSelectedPeriod(null)}
                >
                    <div
                        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-left"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                            <div>
                                <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Period Breakdown</h2>
                                <p className="text-blue-600 font-bold text-sm tracking-widest">{selectedPeriod.value} ({selectedPeriod.type.toUpperCase()})</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleDownloadPDF}
                                    className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full transition-all"
                                    title="Download PDF Report"
                                >
                                    <Printer className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => setSelectedPeriod(null)}
                                    className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-900 transition-all"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {breakdownData.length === 0 ? (
                                <div className="text-center py-12">
                                    <Package className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                    <p className="text-gray-500 font-medium">No sales data recorded for this period.</p>
                                </div>
                            ) : (
                                breakdownData.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all">
                                        <div className="w-16 h-16 bg-white rounded-xl border border-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Package className="text-gray-300 w-8 h-8" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-gray-900 leading-tight mb-1">{item.name}</h4>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-tighter">Qty: {item.quantity}</span>
                                                <span className="font-black text-gray-900">{item.revenue.toLocaleString()} DZD</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer (Total) */}
                        <div className="p-6 bg-gray-50 border-t border-gray-100">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Total Period Revenue</span>
                                <span className="text-xl font-black text-blue-700">{breakdownData.reduce((acc, i) => acc + i.revenue, 0).toLocaleString()} DZD</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes slide-left {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
                .animate-slide-left {
                    animation: slide-left 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
            `}} />
        </div>
    );
};

export default RevenueAnalytics;
