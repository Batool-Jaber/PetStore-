import { Outlet, NavLink, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Avatar from '../common/Avatar'

const adminNavClass = ({ isActive }) =>
  `flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary text-white'
      : 'text-on-surface-variant hover:bg-surface-container'
  }`

function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-8 flex flex-col md:flex-row gap-6">
        <aside className="md:w-56 shrink-0 flex flex-col">
          <div className="mb-6">
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-2xl">
                pets
              </span>
              <span className="font-bold text-primary">لوحة التحكم</span>
            </span>
          </div>

          <nav className="flex md:flex-col gap-2">
            <NavLink to="/admin/categories" className={adminNavClass}>
              <span className="material-symbols-outlined text-lg">
                category
              </span>
              إضافة فئة
            </NavLink>
            <NavLink to="/admin/products" className={adminNavClass}>
              <span className="material-symbols-outlined text-lg">
                inventory_2
              </span>
              إضافة منتج
            </NavLink>
            <NavLink to="/admin/brands" className={adminNavClass}>
                <span className="material-symbols-outlined text-lg">
                    sell
                </span>
                إدارة الماركات
            </NavLink>
            <NavLink to="/admin/orders" className={adminNavClass}>
                <span className="material-symbols-outlined text-lg">
                  receipt_long
                </span>
                إدارة الطلبات
            </NavLink>
          </nav>

          <Link
            to="/"
            className="flex items-center gap-2 mt-4 px-4 py-3 text-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-lg">
              arrow_forward
            </span>
            رجوع للموقع
          </Link>

          {/* Admin Profile Mini - بدل ما يروح لصفحة Profile العادية */}
          <div className="mt-auto pt-4 border-t border-outline-variant/40 hidden md:block">
            <div className="flex items-center gap-3 p-3 bg-surface-container rounded-xl">
              <Avatar name={user?.full_name} size="sm" />
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-on-surface truncate">
                  {user?.full_name}
                </span>
                <span className="text-[10px] text-on-surface-variant">
                  أدمن
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 mt-2 px-3 py-2 text-xs text-error hover:bg-error/10 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-base">
                logout
              </span>
              تسجيل خروج
            </button>
          </div>
        </aside>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout