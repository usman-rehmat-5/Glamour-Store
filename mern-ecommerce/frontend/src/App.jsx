import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Navbar   from './components/Navbar'
import Footer   from './components/Footer'

import Home          from './pages/Home'
import Products      from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import { CategoryPage } from './pages/CategoryPage'
import Cart          from './pages/Cart'
import Checkout      from './pages/Checkout'
import { Login, Register } from './pages/Login'
import { Profile }   from './pages/Profile'
import Contact       from './pages/Contact'
import AdminDashboard from './pages/AdminDashboard'
import OrderDetail from './pages/OrderDetail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

import { ProtectedRoute, AdminRoute } from './utils/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="min-h-screen">
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/products"      element={<Products />} />
          <Route path="/products/:id"  element={<ProductDetail />} />
          <Route path="/category/:category" element={<CategoryPage />} />
          <Route path="/cart"          element={<Cart />} />
          <Route path="/contact"       element={<Contact />} />
          <Route path="/login"         element={<Login />} />
          <Route path="/register"      element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected Routes */}
          <Route path="/checkout"      element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/profile"       element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/orders/:id"    element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin"         element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/*"       element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          {/* 404 */}
          <Route path="*" element={
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
              <p className="text-6xl mb-4">😕</p>
              <h2 className="font-heading text-3xl font-bold text-accent mb-2">Page not found</h2>
              <a href="/" className="btn-primary mt-4 inline-flex">Back to home</a>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="bottom-right" theme="colored" autoClose={3000} />
    </BrowserRouter>
  )
}

export default App
