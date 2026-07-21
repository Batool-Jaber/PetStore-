import { Routes, Route } from 'react-router-dom'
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
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/products" element={<Products />} />
      <Route
        path="/profile"
        element={<ProtectedRoute><Profile /></ProtectedRoute>}/>
      <Route
        path="/admin/categories"
        element={<AdminRoute><AdminCategories /> </AdminRoute>} />
      <Route
        path="/admin/products"
        element={<AdminRoute><AdminProducts /></AdminRoute>}/>
    </Routes>
  )
}

export default AppRoutes