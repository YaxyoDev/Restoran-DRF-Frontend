import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import AdminDishesPage from './pages/AdminDishesPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import CardsWalletPage from './pages/CardsWalletPage';
import LoginPage from './pages/LoginPage';
import MenuOrderingPage from './pages/MenuOrderingPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OtpVerifyPage from './pages/OtpVerifyPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify" element={<OtpVerifyPage />} />

            {/* Customer routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Navbar>
                    <MenuOrderingPage />
                  </Navbar>
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Navbar>
                    <MyOrdersPage />
                  </Navbar>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cards"
              element={
                <ProtectedRoute>
                  <Navbar>
                    <CardsWalletPage />
                  </Navbar>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Navbar>
                    <ProfilePage />
                  </Navbar>
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/dishes"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <AdminDishesPage />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <AdminCategoriesPage />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <AdminOrdersPage />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
