import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AlertBanner from './components/AlertBanner';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OtpPage from './pages/OtpPage';
import NotFoundPage from './pages/NotFoundPage';

import CustomerHome from './pages/customer/CustomerHome';
import ViewProducts from './pages/customer/ViewProducts';
import ViewCart from './pages/customer/ViewCart';
import PaymentPage from './pages/customer/PaymentPage';
import CustomerProfile from './pages/customer/CustomerProfile';
import OrderHistory from './pages/customer/OrderHistory';
import TrackOrder from './pages/customer/TrackOrder';

import MerchantHome from './pages/merchant/MerchantHome';
import AddProduct from './pages/merchant/AddProduct';
import ManageProducts from './pages/merchant/ManageProducts';
import EditProduct from './pages/merchant/EditProduct';
import MerchantProfile from './pages/merchant/MerchantProfile';

import AdminHome from './pages/admin/AdminHome';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminOverview from './pages/admin/AdminOverview';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <AlertBanner />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/customer/register" element={<RegisterPage key="CUSTOMER" role="CUSTOMER" />} />
              <Route path="/merchant/register" element={<RegisterPage key="MERCHANT" role="MERCHANT" />} />
              <Route path="/admin/register" element={<RegisterPage key="ADMIN" role="ADMIN" />} />
              <Route path="/customer/otp" element={<OtpPage key="CUSTOMER" role="CUSTOMER" />} />
              <Route path="/merchant/otp" element={<OtpPage key="MERCHANT" role="MERCHANT" />} />
              <Route path="/admin/otp" element={<OtpPage key="ADMIN" role="ADMIN" />} />

              {/* Customer Routes */}
              <Route
                path="/customer/home"
                element={<ProtectedRoute allowedRole="CUSTOMER"><CustomerHome /></ProtectedRoute>}
              />
              <Route
                path="/customer/products"
                element={<ProtectedRoute allowedRole="CUSTOMER"><ViewProducts /></ProtectedRoute>}
              />
              <Route
                path="/customer/cart"
                element={<ProtectedRoute allowedRole="CUSTOMER"><ViewCart /></ProtectedRoute>}
              />
              <Route
                path="/customer/payment"
                element={<ProtectedRoute allowedRole="CUSTOMER"><PaymentPage /></ProtectedRoute>}
              />
              <Route
                path="/customer/manage-profile"
                element={<ProtectedRoute allowedRole="CUSTOMER"><CustomerProfile /></ProtectedRoute>}
              />
              <Route
                path="/customer/order-history"
                element={<ProtectedRoute allowedRole="CUSTOMER"><OrderHistory /></ProtectedRoute>}
              />
              <Route
                path="/customer/track-orders"
                element={<ProtectedRoute allowedRole="CUSTOMER"><TrackOrder /></ProtectedRoute>}
              />

              {/* Merchant Routes */}
              <Route
                path="/merchant/home"
                element={<ProtectedRoute allowedRole="MERCHANT"><MerchantHome /></ProtectedRoute>}
              />
              <Route
                path="/merchant/add-product"
                element={<ProtectedRoute allowedRole="MERCHANT"><AddProduct /></ProtectedRoute>}
              />
              <Route
                path="/merchant/manage-products"
                element={<ProtectedRoute allowedRole="MERCHANT"><ManageProducts /></ProtectedRoute>}
              />
              <Route
                path="/merchant/edit/:id"
                element={<ProtectedRoute allowedRole="MERCHANT"><EditProduct /></ProtectedRoute>}
              />
              <Route
                path="/merchant/profile"
                element={<ProtectedRoute allowedRole="MERCHANT"><MerchantProfile /></ProtectedRoute>}
              />

              {/* Admin Routes */}
              <Route
                path="/admin/home"
                element={<ProtectedRoute allowedRole="ADMIN"><AdminHome /></ProtectedRoute>}
              />
              <Route
                path="/admin/products"
                element={<ProtectedRoute allowedRole="ADMIN"><AdminProducts /></ProtectedRoute>}
              />
              <Route
                path="/admin/manage-orders"
                element={<ProtectedRoute allowedRole="ADMIN"><AdminOrders /></ProtectedRoute>}
              />
              <Route
                path="/admin/overview"
                element={<ProtectedRoute allowedRole="ADMIN"><AdminOverview /></ProtectedRoute>}
              />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
