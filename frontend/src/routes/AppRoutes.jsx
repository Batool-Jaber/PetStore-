import PublicLayout from '../components/layout/PublicLayout'
import AdminLayout from '../components/layout/AdminLayout'
import Login from '../pages/Login/Login'
import Register from '../pages/Register/Register'
import Home from '../pages/Home/Home'
import Products from '../pages/Products/Products'
import Profile from '../pages/Profile/Profile'
import ProtectedRoute from './ProtectedRoute'
import AdminCategories from '../pages/AdminCategories/AdminCategories'
import AdminRoute from './AdminRoute'
import AdminProducts from '../pages/AdminProducts/AdminProducts'
import AdminBrands from '../pages/AdminBrands/AdminBrands'
import { Routes, Route, Navigate } from 'react-router-dom'
import Cart from '../pages/Cart/Cart'
import Checkout from '../pages/Checkout/Checkout'
import Orders from '../pages/Orders/Orders'
import AdminOrders from '../pages/AdminOrders/AdminOrders'


function AppRoutes() {
  return (
    <Routes>
      {/* صفحات عامة - فيها Header */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/products" element={<Products />} />
       
        <Route
          path="/cart"
          element={<ProtectedRoute> <Cart /></ProtectedRoute>}/>
          <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={ <ProtectedRoute> <Profile /> </ProtectedRoute> }/>
      </Route>

      {/* صفحات الأدمن - بدون Header، بسايدبار خاص فيها */}
       <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Navigate to="/admin/products" replace />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="orders" element={<AdminOrders />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes