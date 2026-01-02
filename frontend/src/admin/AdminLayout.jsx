
import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    User,
    ShoppingBag,
    AlertTriangle
} from 'lucide-react';

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [hasUnread, setHasUnread] = useState(false);
    const location = useLocation();

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            // Fetch Orders and Products (Basic implementation)
            const [ordersRes, productsRes] = await Promise.all([
                fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_URL}/products`)
            ]);

            const orders = ordersRes.ok ? await ordersRes.json() : [];
            const products = productsRes.ok ? await productsRes.json() : [];

            // Process Recent Orders (Limit 3)
            const orderNotifs = orders
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 3)
                .map(order => ({
                    id: `ord-${order._id}`,
                    type: 'order',
                    text: `New Order: ${order.customerName}`,
                    time: new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                }));

            // Process Low Stock (Limit 2)
            const stockNotifs = products
                .filter(p => p.stock < 5)
                .slice(0, 2)
                .map(p => ({
                    id: `stk-${p.id || p._id}`,
                    type: 'alert',
                    text: `Low Stock: ${p.name}`,
                    time: 'Now',
                }));

            const allNotifs = [...orderNotifs, ...stockNotifs];
            setNotifications(allNotifs);

            // Check if there are new notifications since last visit
            const lastCheckedCount = parseInt(localStorage.getItem('lastNotificationCount') || '0');
            if (allNotifs.length > lastCheckedCount) {
                setHasUnread(true);
            }

        } catch (error) {
            console.error("Error loading notifications", error);
        }
    };


    const handleLogout = () => {
        localStorage.removeItem('userToken');
        window.location.href = import.meta.env.VITE_ADMIN_LOGIN;
    };

    const navItems = [
        { name: 'Dashboard', path: import.meta.env.VITE_ADMIN_DASHBOARD, icon: LayoutDashboard },
        { name: 'Products', path: import.meta.env.VITE_ADMIN_PRODUCTS, icon: Package },
        { name: 'Orders', path: import.meta.env.VITE_ADMIN_ORDERS, icon: ShoppingCart },
        { name: 'Settings', path: import.meta.env.VITE_ADMIN_SETTINGS, icon: Settings },
    ];

    const isActive = (path) => {
        if (path === import.meta.env.VITE_ADMIN_DASHBOARD && location.pathname === import.meta.env.VITE_ADMIN_DASHBOARD) return true;
        if (path !== import.meta.env.VITE_ADMIN_DASHBOARD && location.pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">R</div>
                        <span className="text-xl font-bold tracking-wide">Rahti Admin</span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <nav className="p-4 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive(item.path)
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <item.icon size={20} />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-lg w-full transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 relative">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden text-gray-500 hover:text-gray-700"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="flex items-center gap-4 ml-auto">
                        {/* Notifications Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowNotifications(!showNotifications);
                                    if (!showNotifications) {
                                        setHasUnread(false);
                                        localStorage.setItem('lastNotificationCount', notifications.length.toString());
                                    }
                                }}
                                className="relative p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                            >
                                <Bell size={20} />
                                {hasUnread && (
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <h3 className="text-sm font-semibold text-gray-800">Notifications</h3>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {notifications.map(notif => (
                                            <div key={notif.id} className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 flex gap-3 items-center">
                                                {notif.type === 'order' ? <ShoppingBag size={16} className="text-blue-500" /> : <AlertTriangle size={16} className="text-amber-500" />}
                                                <div>
                                                    <p className="text-sm text-gray-800">{notif.text}</p>
                                                    <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {notifications.length === 0 && <div className="px-4 py-3 text-sm text-gray-500 text-center">No new notifications</div>}
                                    </div>
                                    <div className="px-4 py-2 bg-gray-50 text-center border-t border-gray-100">
                                        <Link
                                            to={import.meta.env.VITE_ADMIN_NOTIFICATIONS}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                                            onClick={() => setShowNotifications(false)}
                                        >
                                            View All
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
                                <User size={18} />
                            </div>
                            <span className="text-sm font-medium text-gray-700 hidden md:block">Admin User</span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
