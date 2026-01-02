import React, { useEffect, useState } from 'react';
import { Eye, Check, Loader2, Printer, Search, X } from 'lucide-react';
import { GOOGLE_SCRIPT_URL } from '../constants';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

const OrderList = () => {
    const [orders, setOrders] = useState([]);
    const [loadingAction, setLoadingAction] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDate, setFilterDate] = useState(new Date().toLocaleDateString('en-CA')); // Default to Today
    const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
    const [orderToAccept, setOrderToAccept] = useState(null);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [orderToCancel, setOrderToCancel] = useState(null);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchOrders(1);
        }, 500); // Debounce search
        return () => clearTimeout(timeoutId);
    }, [searchQuery, filterDate]); // Re-fetch when search or filter changes

    const fetchOrders = async (pageNum = 1) => {
        try {
            // Build Query Params
            const params = new URLSearchParams({
                page: pageNum,
                limit: 20,
                search: searchQuery,
                date: filterDate || ''
            });

            const res = await fetch(`${API_URL}/admin/orders?${params.toString()}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setOrders(data.orders);
                setTotalPages(data.pages);
                setPage(data.page);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    const exportDailyPDF = async () => {
        setLoadingAction('export');
        const exportPromise = fetch(`${API_URL}/admin/orders/export-pdf?date=${filterDate}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        toast.promise(exportPromise, {
            loading: 'Generating shipping manifest...',
            success: async (res) => {
                if (res.ok) {
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Orders_${filterDate}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    return 'Manifest downloaded';
                }
                const error = await res.json();
                throw new Error(error.message || "No orders to export");
            },
            error: (err) => `Export failed: ${err.message}`
        });

        setLoadingAction(null);
    };

    // Filtered orders for display
    const filteredOrders = orders;

    const handleAcceptClick = (order) => {
        setOrderToAccept(order);
        setIsAcceptModalOpen(true);
    };

    const acceptOrder = async (order) => {
        setLoadingAction(order._id);

        const acceptPromise = (async () => {
            // 1. Update Status in Local Backend
            const res = await fetch(`${API_URL}/admin/orders/${order._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'confirmed' })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Failed to update order");
            }

            // 2. Sync to Google Sheets
            const payload = {
                date: new Date(order.createdAt).toLocaleString(),
                productName: order.cartItems.map(item => item.name).join(', '),
                totalPrice: order.totalAmount + " DZD",
                customerName: order.customerName,
                phone: order.phoneNumber,
                wilaya: order.wilaya,
                commune: order.commune,
                address: order.address,
                quantity: order.cartItems.reduce((acc, item) => acc + item.quantity, 0),
            };

            await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            fetchOrders(); // Refresh list
            return `Order from ${order.customerName} accepted!`;
        })();

        toast.promise(acceptPromise, {
            loading: 'Accepting order...',
            success: (msg) => msg,
            error: (err) => `Error: ${err.message}`
        });

        setLoadingAction(null);
    };

    const handleCancelClick = (order) => {
        setOrderToCancel(order);
        setIsCancelModalOpen(true);
    };

    const cancelOrder = async (order) => {
        setLoadingAction(order._id);
        const cancelPromise = (async () => {
            const res = await fetch(`${API_URL}/admin/orders/${order._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'cancelled' })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Failed to cancel order");
            }

            fetchOrders();
            return `Order #${order._id.slice(-6).toUpperCase()} cancelled`;
        })();

        toast.promise(cancelPromise, {
            loading: 'Cancelling order...',
            success: (msg) => msg,
            error: (err) => `Error: ${err.message}`
        });
        setLoadingAction(null);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered': return 'bg-green-500/10 text-green-400 border border-green-500/20';
            case 'shipped': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
            case 'cancelled': return 'bg-red-500/10 text-red-400 border border-red-500/20';
            default: return 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] border border-[var(--accent-gold)]/20';
        }
    };

    const [expandedOrderId, setExpandedOrderId] = useState(null);

    const toggleExpand = (id) => {
        setExpandedOrderId(expandedOrderId === id ? null : id);
    };

    return (
        <div className="p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-4">
                        <div>
                            <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">Mission Orders</h1>
                            <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">Track & Fulfill Objectives</p>
                        </div>
                    </div>

                    <div className="bg-[var(--bg-secondary)] p-4 rounded-sm shadow-sm border border-[var(--border-color)] space-y-4">
                        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                            {/* Search (Left) */}
                            <div className="flex items-center gap-3 bg-black/20 border border-[var(--border-color)] rounded-sm px-4 py-2.5 focus-within:border-[var(--accent-gold)] transition-all flex-1 max-w-xl">
                                <Search className="w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="SEARCH INTEL (NAME, ID)..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-transparent border-none outline-none text-sm w-full font-bold text-gray-300 placeholder:text-gray-600 uppercase tracking-wide"
                                />
                            </div>

                            {/* Date (Right) */}
                            <div className="flex items-center gap-4 bg-black/20 px-4 py-2 rounded-sm border border-[var(--border-color)]">
                                <span className="text-xs font-black text-[var(--accent-gold)] uppercase tracking-widest hidden sm:block">Filter Date</span>
                                <input
                                    type="date"
                                    value={filterDate}
                                    onChange={(e) => setFilterDate(e.target.value)}
                                    className="border-none bg-transparent rounded-sm py-1 text-sm font-bold text-gray-300 focus:ring-0 outline-none uppercase"
                                />
                            </div>
                        </div>

                        {/* Full Width PDF Button */}
                        <button
                            onClick={exportDailyPDF}
                            disabled={loadingAction === 'export' || filteredOrders.length === 0}
                            className="w-full bg-[var(--accent-gold)] hover:bg-yellow-500 text-black py-3.5 rounded-sm font-black text-xs lg:text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] active:scale-[0.99] disabled:opacity-50 disabled:bg-gray-700 disabled:shadow-none disabled:cursor-not-allowed group"
                        >
                            {loadingAction === 'export' ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Printer className="w-6 h-6 group-hover:scale-110 transition-transform" />
                            )}
                            Download Daily Shipping Manifest (PDF)
                        </button>
                    </div>
                </div>

                <div className="bg-[var(--bg-secondary)] rounded-sm shadow-2xl overflow-hidden border border-[var(--border-color)]">
                    {filteredOrders.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            <div className="w-16 h-16 bg-black/30 rounded-full flex items-center justify-center mx-auto mb-4 border border-[var(--border-color)]">
                                <Search className="w-8 h-8 text-gray-600" />
                            </div>
                            <p className="text-lg font-bold uppercase tracking-widest text-gray-400">No Orders Found</p>
                            <p className="text-sm font-mono text-gray-600 mt-2">Adjust filters to reveal data.</p>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[var(--border-color)]">
                            <thead className="bg-black/40">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Order ID</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Customer</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Location</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Total</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Status</th>
                                    <th className="px-6 py-4 text-right text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Command</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-color)] bg-[var(--bg-secondary)]">
                                {/* Pagination Controls */}
                                <tr>
                                    <td colSpan="6" className="px-6 py-3 bg-black/20 border-b border-[var(--border-color)]">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Page {page} of {totalPages}</span>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => fetchOrders(page - 1)}
                                                    disabled={page <= 1}
                                                    className="px-3 py-1 bg-transparent border border-[var(--border-color)] rounded-sm text-xs font-bold text-[var(--accent-gold)] uppercase tracking-wide disabled:opacity-50 hover:bg-[var(--accent-gold)] hover:text-black transition-colors"
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    onClick={() => fetchOrders(page + 1)}
                                                    disabled={page >= totalPages}
                                                    className="px-3 py-1 bg-transparent border border-[var(--border-color)] rounded-sm text-xs font-bold text-[var(--accent-gold)] uppercase tracking-wide disabled:opacity-50 hover:bg-[var(--accent-gold)] hover:text-black transition-colors"
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                {filteredOrders.map((order) => (
                                    <React.Fragment key={order._id}>
                                        <tr className={`${expandedOrderId === order._id ? 'bg-[var(--accent-gold)]/5' : 'hover:bg-white/5 transition-colors'}`}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--accent-gold)] font-mono font-medium tracking-wider">#{order._id.slice(-6).toUpperCase()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-white uppercase tracking-wide">{order.customerName}</div>
                                                <div className="text-xs text-gray-500 font-mono mt-1">{order.phoneNumber}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-300 font-bold uppercase">{order.wilaya}</div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">{order.commune}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-white">
                                                {order.totalAmount} DZD
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-0.5 inline-flex text-[10px] font-black rounded-sm border uppercase tracking-widest ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                                                {/* Action Buttons */}
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleAcceptClick(order)}
                                                        disabled={loadingAction === order._id}
                                                        className="bg-green-500/10 text-green-400 p-2 rounded-sm border border-green-500/20 hover:bg-green-500 hover:text-black transition-all disabled:opacity-50"
                                                        title="Accept & Sync"
                                                    >
                                                        {loadingAction === order._id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Check className="w-4 h-4 stroke-[3]" />
                                                        )}
                                                    </button>
                                                )}
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleCancelClick(order)}
                                                        disabled={loadingAction === order._id}
                                                        className="bg-red-500/10 text-red-400 p-2 rounded-sm border border-red-500/20 hover:bg-red-500 hover:text-black transition-all disabled:opacity-50"
                                                        title="Cancel Order"
                                                    >
                                                        <X className="w-4 h-4 stroke-[3]" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => toggleExpand(order._id)}
                                                    className={`p-2 rounded-sm border transition-all ${expandedOrderId === order._id ? 'bg-[var(--accent-gold)] text-black border-[var(--accent-gold)]' : 'border-[var(--border-color)] text-gray-400 hover:text-[var(--accent-gold)] hover:border-[var(--accent-gold)]'}`}
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4 stroke-[2.5]" />
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedOrderId === order._id && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-6 bg-black/40 border-y border-[var(--border-color)]">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-2">
                                                        <div className="bg-[var(--bg-primary)] p-5 rounded-sm border border-[var(--border-color)]">
                                                            <h4 className="text-[10px] font-black uppercase text-[var(--accent-gold)] mb-4 tracking-[0.2em] flex items-center gap-2">
                                                                <Search className="w-3 h-3" /> Target Information
                                                            </h4>
                                                            <div className="space-y-3">
                                                                <p className="text-sm flex justify-between border-b border-gray-800 pb-2"><span className="text-gray-500 text-xs font-bold uppercase tracking-wide">Address</span> <span className="font-bold text-gray-300 text-right">{order.address}</span></p>
                                                                <p className="text-sm flex justify-between border-b border-gray-800 pb-2"><span className="text-gray-500 text-xs font-bold uppercase tracking-wide">Commune</span> <span className="font-bold text-gray-300">{order.commune}</span></p>
                                                                <p className="text-sm flex justify-between border-b border-gray-800 pb-2"><span className="text-gray-500 text-xs font-bold uppercase tracking-wide">Wilaya</span> <span className="font-bold text-gray-300">{order.wilaya}</span></p>
                                                                <p className="text-sm flex justify-between border-b border-gray-800 pb-2"><span className="text-gray-500 text-xs font-bold uppercase tracking-wide">Timestamp</span> <span className="font-bold text-gray-300 text-xs font-mono">{new Date(order.createdAt).toLocaleTimeString()}</span></p>
                                                                <p className="text-sm flex justify-between pt-2"><span className="text-gray-500 text-xs font-bold uppercase tracking-wide">Comms</span> <span className="font-black text-[var(--accent-gold)] text-base font-mono">{order.phoneNumber}</span></p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-[var(--bg-primary)] p-5 rounded-sm border border-[var(--border-color)]">
                                                            <h4 className="text-[10px] font-black uppercase text-[var(--accent-gold)] mb-4 tracking-[0.2em] flex items-center gap-2">
                                                                <Printer className="w-3 h-3" /> Supply Request
                                                            </h4>
                                                            <div className="space-y-3">
                                                                {order.cartItems.map((item, idx) => (
                                                                    <div key={idx} className="bg-white/5 p-3 rounded-sm border border-[var(--border-color)] flex justify-between items-center group hover:border-[var(--accent-gold)] transition-colors">
                                                                        <div>
                                                                            <span className="font-bold text-sm text-gray-200 block uppercase tracking-wide">{item.name}</span>
                                                                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{item.price} DZD / unit</span>
                                                                        </div>
                                                                        <span className="bg-[var(--accent-gold)] px-2 py-0.5 rounded-sm font-black text-black text-xs">x{item.quantity}</span>
                                                                    </div>
                                                                ))}
                                                                <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex justify-between items-end">
                                                                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Total Value</span>
                                                                    <span className="text-2xl font-black text-white tracking-tight font-['Oswald']">{order.totalAmount} DZD</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={isAcceptModalOpen}
                onClose={() => setIsAcceptModalOpen(false)}
                onConfirm={() => acceptOrder(orderToAccept)}
                title="Authorize Supply Drop"
                message={`Confirm deployment for operator ${orderToAccept?.customerName}. This will initiate logistics synchronization.`}
                confirmText="Authorize"
                type="primary"
            />

            <ConfirmModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={() => cancelOrder(orderToCancel)}
                title="Abort Mission"
                message={`Are you sure you want to abort the order for ${orderToCancel?.customerName}? This action is irreversible.`}
                confirmText="Abort"
                type="danger"
            />
        </div>
    );
};

export default OrderList;
