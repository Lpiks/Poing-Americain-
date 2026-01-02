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

            // If strict date filtering is needed on backend, we'd add it to query. 
            // For now, let's just search. If needed, we can implemented date filtering on backend too.
            // But to keep it simple and match "Pagination" request:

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
    // Filter logic moved to backend. Use 'orders' directly.
    const filteredOrders = orders;

    // To maintain Client-side date filtering if strictly required without backend support yet:
    // Ideally we move date filter to backend too. For now let's apply it if set.
    // NOTE: Mixing server pagination + client filtering is bad (only filters current page). 
    // Best to ignore date filter for now or implement on backend. 
    // Let's assume user wants to Search primarily. 
    // If they want date filter, we'd add &date=... to API. 
    // Let's leave filteredOrders as 'orders' for now to enable full pagination flow.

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
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'shipped': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-yellow-100 text-yellow-800';
        }
    };

    const [expandedOrderId, setExpandedOrderId] = useState(null);

    const toggleExpand = (id) => {
        setExpandedOrderId(expandedOrderId === id ? null : id);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8 space-y-6">
                    <div className="flex justify-between items-center">
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Orders Management</h1>
                    </div>

                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                            {/* Search (Left) */}
                            <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white transition-all flex-1 max-w-xl shadow-inner">
                                <Search className="w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by client name or order #ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-transparent border-none outline-none text-sm w-full font-medium text-gray-700 placeholder:text-gray-400"
                                />
                            </div>

                            {/* Date (Right) */}
                            <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                                <span className="text-xs font-black text-gray-400 uppercase tracking-widest hidden sm:block">Filter Date</span>
                                <input
                                    type="date"
                                    value={filterDate}
                                    onChange={(e) => setFilterDate(e.target.value)}
                                    className="border-none bg-transparent rounded-lg py-1 text-sm font-bold text-gray-700 focus:ring-0 outline-none"
                                />
                            </div>
                        </div>

                        {/* Full Width PDF Button */}
                        <button
                            onClick={exportDailyPDF}
                            disabled={loadingAction === 'export' || filteredOrders.length === 0}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-blue-200 active:scale-[0.99] disabled:opacity-50 disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed group"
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

                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                    {filteredOrders.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Search className="w-8 h-8 text-gray-300" />
                            </div>
                            <p className="text-lg font-medium">No orders found for this date.</p>
                            <p className="text-sm">Try selecting a different date or check back later.</p>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Location</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {/* Pagination Controls */}
                                <tr>
                                    <td colSpan="6" className="px-6 py-3 bg-gray-50 border-b border-gray-100">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-gray-500">Page {page} of {totalPages}</span>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => fetchOrders(page - 1)}
                                                    disabled={page <= 1}
                                                    className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm font-medium disabled:opacity-50 hover:bg-gray-50"
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    onClick={() => fetchOrders(page + 1)}
                                                    disabled={page >= totalPages}
                                                    className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm font-medium disabled:opacity-50 hover:bg-gray-50"
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                {filteredOrders.map((order) => (
                                    <React.Fragment key={order._id}>
                                        <tr className={expandedOrderId === order._id ? 'bg-blue-50' : 'hover:bg-gray-50 transition-colors'}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono font-medium">#{order._id.slice(-6).toUpperCase()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-gray-900">{order.customerName}</div>
                                                <div className="text-xs text-gray-500 font-medium">{order.phoneNumber}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 font-medium">{order.wilaya}</div>
                                                <div className="text-xs text-gray-500">{order.commune}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-blue-600">
                                                {order.totalAmount} DZD
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full border ${getStatusColor(order.status)}`}>
                                                    {order.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleAcceptClick(order)}
                                                        disabled={loadingAction === order._id}
                                                        className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-all shadow-sm hover:shadow active:scale-95 disabled:opacity-50"
                                                        title="Accept & Sync"
                                                    >
                                                        {loadingAction === order._id ? (
                                                            <Loader2 className="w-5 h-5 animate-spin" />
                                                        ) : (
                                                            <Check className="w-5 h-5 stroke-[3]" />
                                                        )}
                                                    </button>
                                                )}
                                                {order.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleCancelClick(order)}
                                                        disabled={loadingAction === order._id}
                                                        className="bg-red-100 text-red-600 p-2 rounded-lg hover:bg-red-200 transition-all shadow-sm hover:shadow active:scale-95 disabled:opacity-50"
                                                        title="Cancel Order"
                                                    >
                                                        <X className="w-5 h-5 stroke-[3]" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => toggleExpand(order._id)}
                                                    className={`p-2 rounded-lg transition-all shadow-sm hover:shadow active:scale-95 ${expandedOrderId === order._id ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                                                    title="View Details"
                                                >
                                                    <Eye className="w-5 h-5 stroke-[2.5]" />
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedOrderId === order._id && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-6 bg-blue-50/50 border-y border-blue-100 shadow-inner">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-2">
                                                        <div className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm">
                                                            <h4 className="text-xs font-black uppercase text-blue-400 mb-4 tracking-wider flex items-center gap-2">
                                                                <Search className="w-4 h-4" /> Customer Information
                                                            </h4>
                                                            <div className="space-y-3">
                                                                <p className="text-sm flex justify-between"><span className="text-gray-500">Address:</span> <span className="font-bold text-gray-900">{order.address}</span></p>
                                                                <p className="text-sm flex justify-between"><span className="text-gray-500">Commune:</span> <span className="font-bold text-gray-900">{order.commune}</span></p>
                                                                <p className="text-sm flex justify-between"><span className="text-gray-500">Wilaya:</span> <span className="font-bold text-gray-900">{order.wilaya}</span></p>
                                                                <p className="text-sm flex justify-between"><span className="text-gray-500">Order Time:</span> <span className="font-bold text-gray-900">{new Date(order.createdAt).toLocaleTimeString()}</span></p>
                                                                <p className="text-sm flex justify-between pt-2 border-t border-gray-50"><span className="text-gray-500">Phone:</span> <span className="font-black text-blue-600 text-base">{order.phoneNumber}</span></p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm">
                                                            <h4 className="text-xs font-black uppercase text-blue-400 mb-4 tracking-wider flex items-center gap-2">
                                                                <Printer className="w-4 h-4" /> Order Content
                                                            </h4>
                                                            <div className="space-y-3">
                                                                {order.cartItems.map((item, idx) => (
                                                                    <div key={idx} className="bg-blue-50/30 p-3 rounded-lg border border-blue-50 flex justify-between items-center group hover:bg-blue-50 transition-colors">
                                                                        <div>
                                                                            <span className="font-bold text-sm text-gray-900 block">{item.name}</span>
                                                                            <span className="text-xs text-blue-500 font-bold">{item.price} DZD / unit</span>
                                                                        </div>
                                                                        <span className="bg-white px-2.5 py-1 rounded-md border border-blue-100 font-black text-blue-600 text-sm">x{item.quantity}</span>
                                                                    </div>
                                                                ))}
                                                                <div className="mt-4 pt-4 border-t-2 border-dashed border-blue-100 flex justify-between items-end">
                                                                    <span className="text-sm font-bold text-gray-500">TOTAL AMOUNT</span>
                                                                    <span className="text-2xl font-black text-blue-700 tracking-tight">{order.totalAmount} DZD</span>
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
                title="Accept Order"
                message={`Are you sure you want to accept this order from ${orderToAccept?.customerName}? This will sync the data to Google Sheets immediately.`}
                confirmText="Accept & Sync"
                type="primary"
            />

            <ConfirmModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={() => cancelOrder(orderToCancel)}
                title="Cancel Order"
                message={`Are you sure you want to cancel this order from ${orderToCancel?.customerName}? This action cannot be undone.`}
                confirmText="Cancel Order"
                type="danger"
            />
        </div>
    );
};

export default OrderList;
