import PublicLayout from '../components/layout/PublicLayout'
import AdminLayout from '../components/layout/AdminLayout'
import Login from '../pages/Login/Login'
import Register from '../pages/Register/Register'
import Home from '../pages/Home/Home'
import Categories from '../pages/Categories/Categories'
import Products from '../pages/Products/Products'
import Profile from '../pages/Profile/Profile'
import ProtectedRoute from './ProtectedRoute'
import AdminCategories from '../pages/AdminCategories/AdminCategories'
import AdminRoute from './AdminRoute'
import AdminProducts from '../pages/AdminProducts/AdminProducts'
import Brands from '../pages/Brands/Brands'
import AdminBrands from '../pages/AdminBrands/AdminBrands'
import { Routes, Route, Navigate } from 'react-router-dom'

function AppRoutes() {
  return (
    <Routes>
      {/* صفحات عامة - فيها Header */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/products" element={<Products />} />
        <Route path="/brands" element={<Brands />} />
        
        <Route
          path="/profile"
          element={ <ProtectedRoute> <Profile /> </ProtectedRoute> }/>
      </Route>

      {/* صفحات الأدمن - بدون Header، بسايدبار خاص فيها */}
        <Route
          path="/admin"
          element={<AdminRoute><AdminLayout /> </AdminRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Navigate to="/admin/products" replace />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="brands" element={<AdminBrands />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes