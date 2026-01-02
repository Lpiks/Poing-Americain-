
import React, { useEffect, useState } from 'react';
import { ShoppingBag, AlertTriangle, Info } from 'lucide-react';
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
                text: `New Order #${order._id.slice(-6)} by ${order.customerName}`,
                time: new Date(order.createdAt),
                link: import.meta.env.VITE_ADMIN_ORDERS
            }));

            // Process Low Stock Products into Alerts
            const stockNotifs = products
                .filter(p => p.stock < 5)
                .map(p => ({
                    id: `stk-${p.id || p._id}`,
                    type: 'alert',
                    text: `Low Stock Warning: ${p.name} (${p.stock} left)`,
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
        if (type === 'order') return <ShoppingBag className="w-5 h-5 text-blue-500" />;
        if (type === 'alert') return <AlertTriangle className="w-5 h-5 text-amber-500" />;
        return <Info className="w-5 h-5 text-gray-500" />;
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Notifications</h1>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No new notifications.</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {notifications.map((notif) => (
                                <Link to={notif.link} key={notif.id} className="block hover:bg-gray-50 transition-colors">
                                    <div className="p-4 flex items-start gap-4">
                                        <div className={`mt-1 p-2 rounded-full bg-gray-50`}>
                                            {getIcon(notif.type)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{notif.text}</p>
                                            <p className="text-sm text-gray-500 mt-1">{notif.time.toLocaleString()}</p>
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
