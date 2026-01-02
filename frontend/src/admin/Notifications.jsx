
import React, { useEffect, useState } from 'react';
import { ShoppingBag, AlertTriangle, Info, Bell, ShieldAlert, Package, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch Orders and Products concurrently
            const [ordersRes, productsRes] = await Promise.all([
                fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/products`)
            ]);

            const orders = await ordersRes.json();
            const products = await productsRes.json();

            // Process Orders into Notifications
            const orderNotifs = orders.map(order => ({
                id: `ord-${order._id}`,
                type: 'order',
                text: `New Deployment #${order._id.slice(-6)} requested by ${order.customerName}`,
                time: new Date(order.createdAt),
                link: import.meta.env.VITE_ADMIN_ORDERS
            }));

            // Process Low Stock Products into Alerts
            const stockNotifs = products
                .filter(p => p.stock < 5)
                .map(p => ({
                    id: `stk-${p.id || p._id}`,
                    type: 'alert',
                    text: `Critical Supply Level: ${p.name} (${p.stock} units remaining)`,
                    time: new Date(), // For now, just show as current alert
                    link: import.meta.env.VITE_ADMIN_PRODUCTS_EDIT.replace(':id', p.id || p._id)
                }));

            // Merge and Sort by Date (newest first)
            const allNotifs = [...orderNotifs, ...stockNotifs].sort((a, b) => b.time - a.time);
            setNotifications(allNotifs);

        } catch (error) {
            console.error("Error fetching notifications", error);
        }
    };

    const getIcon = (type) => {
        if (type === 'order') return <Package className="w-5 h-5 text-[var(--accent-gold)]" />;
        if (type === 'alert') return <ShieldAlert className="w-5 h-5 text-red-500" />;
        return <Info className="w-5 h-5 text-gray-400" />;
    };

    return (
        <div className="min-h-screen bg-[var(--bg-primary)] p-4 lg:p-8 relative overflow-hidden">
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-8 border-b border-[var(--border-color)] pb-6">
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-sm text-[var(--accent-gold)] relative">
                        <Bell size={24} />
                        {notifications.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">Command Center Feed</h1>
                        <p className="text-gray-500 uppercase tracking-widest text-xs mt-1">Live tactical updates and alerts</p>
                    </div>
                </div>

                <div className="bg-[var(--bg-secondary)] rounded-sm shadow-xl border border-[var(--border-color)] overflow-hidden">
                    {notifications.length === 0 ? (
                        <div className="p-12 text-center text-gray-600 border border-dashed border-gray-800 m-8 rounded-sm">
                            <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="font-bold uppercase tracking-widest text-sm">All Systems Nominal. No new alerts.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#333]">
                            {notifications.map((notif) => (
                                <Link to={notif.link} key={notif.id} className="block hover:bg-[var(--accent-gold)]/5 transition-all group border-l-2 border-transparent hover:border-[var(--accent-gold)]">
                                    <div className="p-6 flex items-start gap-4">
                                        <div className={`mt-1 p-2 rounded-sm bg-black border border-[var(--border-color)] group-hover:border-[var(--accent-gold)] transition-colors`}>
                                            {getIcon(notif.type)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-200 group-hover:text-white transition-colors">{notif.text}</p>
                                            <p className="text-xs font-mono text-[var(--accent-gold)] mt-2 uppercase tracking-wider">{notif.time.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Notifications;
