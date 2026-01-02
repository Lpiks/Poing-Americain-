import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
// Lazy load the ProductDetails page to reduce initial bundle size
const ProductDetails = React.lazy(() => import("./components/ProductDetails"));
const AdminDashboard = React.lazy(() => import("./admin/AdminDashboard"));
const AdminLogin = React.lazy(() => import("./admin/AdminLogin"));
const AdminLayout = React.lazy(() => import("./admin/AdminLayout"));
const ProductList = React.lazy(() => import("./admin/ProductList"));
const ProductForm = React.lazy(() => import("./admin/ProductForm"));
const OrderList = React.lazy(() => import("./admin/OrderList"));
const Settings = React.lazy(() => import("./admin/Settings"));
const Notifications = React.lazy(() => import("./admin/Notifications"));
const RevenueAnalytics = React.lazy(() => import("./admin/RevenueAnalytics"));
import ProtectedRoute from "./admin/ProtectedRoute";
import ProductCard from "./components/ProductCard";
import Footer from "./components/Footer";
import { products } from "./constants";
import AboutSection from "./components/AboutSection";

// Simple Home Component
const HomePage = () => {
  const { t } = useTranslation();
  const [dbProducts, setDbProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  React.useEffect(() => {
    fetch(`${API_URL}/products`)
      .then(res => res.json())
      .then(data => {
        setDbProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching products:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Store...</div>;

  const displayProducts = dbProducts;

  return (
    <>
      <Hero />
      <div
        id="products"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          {t('home.our_collection')}
        </h2>
        <div className={`grid gap-6 mx-auto ${displayProducts.length === 1 ? 'grid-cols-1 max-w-md' :
          displayProducts.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl' :
            displayProducts.length === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl' :
              'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}>
          {displayProducts.map((product) => (
            <ProductCard key={product.id || product._id} product={product} />
          ))}
        </div>
      </div>
      <AboutSection />
      <Footer />
    </>
  );
};

import { useTranslation } from "react-i18next";
import { useEffect } from "react";

// Layout for public pages (Storefront)
const PublicLayout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

const App = () => {
  const { i18n } = useTranslation();

  // Keep this sync logic for runtime language switches (e.g. user toggles button)
  // The initial state is now handled by index.html for performance
  useEffect(() => {
    document.documentElement.dir = i18n.language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />
      <div className="min-h-screen bg-gray-50">
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
          <Routes>
            {/* Public Routes with Navbar */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:id" element={<ProductDetails />} />
            </Route>

            {/* Admin Routes (No Navbar) */}
            <Route path={import.meta.env.VITE_ADMIN_LOGIN} element={<AdminLogin />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path={import.meta.env.VITE_ADMIN_DASHBOARD} element={<AdminDashboard />} />
                <Route path={import.meta.env.VITE_ADMIN_PRODUCTS} element={<ProductList />} />
                <Route path={import.meta.env.VITE_ADMIN_PRODUCTS_NEW} element={<ProductForm />} />
                <Route path={import.meta.env.VITE_ADMIN_PRODUCTS_EDIT} element={<ProductForm />} />
                <Route path={import.meta.env.VITE_ADMIN_ORDERS} element={<OrderList />} />
                <Route path={import.meta.env.VITE_ADMIN_SETTINGS} element={<Settings />} />
                <Route path={import.meta.env.VITE_ADMIN_NOTIFICATIONS} element={<Notifications />} />
                <Route path={import.meta.env.VITE_ADMIN_REVENUE} element={<RevenueAnalytics />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  );
};

export default App;
