import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AdminLayout from './components/layout/AdminLayout';
import Spinner from './components/ui/Spinner';

const Dashboard   = lazy(() => import('./pages/Dashboard'));
const Products    = lazy(() => import('./pages/Products'));
const Orders      = lazy(() => import('./pages/Orders'));
const Users       = lazy(() => import('./pages/Users'));
const Inventory   = lazy(() => import('./pages/Inventory'));
const Analytics   = lazy(() => import('./pages/Analytics'));
const FraudLogs   = lazy(() => import('./pages/FraudLogs'));
const Login       = lazy(() => import('./pages/Login'));

function AdminRoute({ children }) {
  const { token } = useSelector(s => s.auth);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="flex justify-center items-center h-screen"><Spinner size="lg" /></div>}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <AdminRoute>
              <AdminLayout>
                <Routes>
                  <Route path="/"          element={<Dashboard />} />
                  <Route path="/products"  element={<Products />} />
                  <Route path="/orders"    element={<Orders />} />
                  <Route path="/users"     element={<Users />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/fraud"     element={<FraudLogs />} />
                </Routes>
              </AdminLayout>
            </AdminRoute>
          } />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
