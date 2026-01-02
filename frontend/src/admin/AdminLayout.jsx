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
        <div className="min-h-screen bg-[var(--bg-primary)] flex font-sans text-gray-300">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-between p-4 border-b border-[var(--border-color)] bg-black/20">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[var(--accent-gold)] rounded-sm flex items-center justify-center font-bold text-xl text-black font-['Oswald']">P</div>
                        <span className="text-xl font-bold tracking-tighter uppercase font-['Oswald'] text-white">Poing <span className="text-[var(--accent-gold)]">Admin</span></span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-sm transition-all border-l-2 ${isActive(item.path)
                                ? 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] border-[var(--accent-gold)]'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white border-transparent'
                                }`}
                        >
                            <item.icon size={20} />
                            <span className="font-bold uppercase tracking-wider text-sm">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-[var(--border-color)] bg-black/20">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-sm w-full transition-colors uppercase tracking-wider font-bold text-sm"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="bg-[var(--bg-secondary)] border-b border-[var(--border-color)] h-16 flex items-center justify-between px-4 lg:px-8 relative backdrop-blur-md">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden text-gray-400 hover:text-white"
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
                                className="relative p-2 text-gray-400 hover:text-[var(--accent-gold)] transition-colors"
                            >
                                <Bell size={20} />
                                {hasUnread && (
                                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-black"></span>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-3 w-80 bg-[var(--bg-card)] rounded-sm shadow-2xl border border-[var(--border-color)] py-2 z-50">
                                    <div className="px-4 py-2 border-b border-[var(--border-color)]">
                                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notifications</h3>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {notifications.map(notif => (
                                            <div key={notif.id} className="px-4 py-3 hover:bg-white/5 cursor-pointer border-b border-[var(--border-color)] last:border-0 flex gap-3 items-center">
                                                {notif.type === 'order' ? <ShoppingBag size={16} className="text-[var(--accent-gold)]" /> : <AlertTriangle size={16} className="text-red-500" />}
                                                <div>
                                                    <p className="text-sm text-gray-200">{notif.text}</p>
                                                    <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {notifications.length === 0 && <div className="px-4 py-3 text-sm text-gray-500 text-center">No new notifications</div>}
                                    </div>
                                    <div className="px-4 py-2 bg-black/20 text-center border-t border-[var(--border-color)]">
                                        <Link
                                            to={import.meta.env.VITE_ADMIN_NOTIFICATIONS}
                                            className="text-xs font-bold text-[var(--accent-gold)] hover:text-yellow-400 uppercase tracking-widest"
                                            onClick={() => setShowNotifications(false)}
                                        >
                                            View All
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3 pl-4 border-l border-[var(--border-color)]">
                            <div className="w-8 h-8 bg-[var(--accent-gold)] rounded-full flex items-center justify-center text-black font-bold">
                                <User size={18} />
                            </div>
                            <span className="text-sm font-bold text-gray-300 hidden md:block uppercase tracking-wider">Commander</span>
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
