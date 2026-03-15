import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Spinner from './components/ui/Spinner';

const Home        = lazy(() => import('./pages/Home'));
const Products    = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart        = lazy(() => import('./pages/Cart'));
const Checkout    = lazy(() => import('./pages/Checkout'));
const Orders      = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Login       = lazy(() => import('./pages/Login'));
const Register    = lazy(() => import('./pages/Register'));
const Profile     = lazy(() => import('./pages/Profile'));
const Payment     = lazy(() => import('./pages/Payment'));
const Search      = lazy(() => import('./pages/Search'));

function PrivateRoute({ children }) {
  const { token } = useSelector(s => s.auth);
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<div className="flex justify-center py-20"><Spinner size="lg" /></div>}>
            <Routes>
              <Route path="/"               element={<Home />} />
              <Route path="/products"       element={<Products />} />
              <Route path="/products/:id"   element={<ProductDetail />} />
              <Route path="/search"         element={<Search />} />
              <Route path="/login"          element={<Login />} />
              <Route path="/register"       element={<Register />} />
              <Route path="/cart"           element={<PrivateRoute><Cart /></PrivateRoute>} />
              <Route path="/checkout"       element={<PrivateRoute><Checkout /></PrivateRoute>} />
              <Route path="/payment"        element={<PrivateRoute><Payment /></PrivateRoute>} />
              <Route path="/orders"         element={<PrivateRoute><Orders /></PrivateRoute>} />
              <Route path="/orders/:id"     element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
              <Route path="/profile"        element={<PrivateRoute><Profile /></PrivateRoute>} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
