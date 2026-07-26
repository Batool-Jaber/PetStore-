import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import Avatar from '../../components/common/Avatar'
import { getOrders } from '../../services/orderService'
import { getProducts } from '../../services/productService'

const ACTIVE_STATUSES = ['pending', 'shipped']

const STATUS_LABELS = {
  pending: { label: 'قيد المعالجة', className: 'bg-primary-container/10 text-primary-container' },
  shipped: { label: 'قيد الشحن', className: 'bg-secondary/10 text-secondary' },
  delivered: { label: 'تم التوصيل', className: 'text-emerald-600' },
  cancelled: { label: 'ملغى', className: 'text-error' },
}

function Profile() {
  const { user, logout } = useAuth()
  const isAdmin = user?.role_id === 2

  const [orders, setOrders] = useState([])
  const [productNameById, setProductNameById] = useState({})
  const [ordersLoading, setOrdersLoading] = useState(true)

  useEffect(() => {
    const fetchOrdersData = async () => {
      try {
        const [ordersData, productsData] = await Promise.all([
          getOrders(),
          getProducts(),
        ])
        setOrders(ordersData)
        const map = {}
        productsData.forEach((p) => (map[p.id] = p.name))
        setProductNameById(map)
      } catch (err) {
        setOrders([])
      } finally {
        setOrdersLoading(false)
      }
    }
    fetchOrdersData()
  }, [])

  const totalSpent = orders.reduce((sum, o) => sum + Number(o.total_amount), 0)
  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.order_status))
  const pastOrders = orders.filter((o) => !ACTIVE_STATUSES.includes(o.order_status))

  const getOrderSummaryText = (order) => {
    if (order.items.length === 0) return ''
    const first = productNameById[order.items[0].product_id] || `منتج #${order.items[0].product_id}`
    const rest = order.items.length - 1
    return rest > 0 ? `${first} + ${rest} منتج آخر` : first
  }

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-10 flex flex-col md:flex-row gap-6">
        {/* Sidebar - desktop only */}
        <aside className="hidden md:flex flex-col w-64 gap-2 h-fit sticky top-24 bg-surface-container rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-4 mb-4 px-2">
            <Avatar name={user?.full_name} size="sm" />
            <div>
              <p className="text-sm font-bold text-primary">
                {user?.full_name}
              </p>
              <p className="text-xs text-on-surface-variant">
                {isAdmin ? 'أدمن' : 'عميل ملكي'}
              </p>
            </div>
          </div>

          
           <a className="flex items-center gap-3 bg-primary-container/10 text-primary rounded-lg px-4 py-3"
            href="#"
          >
            <span className="material-symbols-outlined">person</span>
            <span className="text-sm font-medium">الملف الشخصي</span>
          </a>


          <div className="mt-4 pt-4 border-t border-outline-variant">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 text-error px-4 py-3 rounded-lg hover:bg-error/10 transition-colors"
            >
              <span className="material-symbols-outlined">logout</span>
              <span className="text-sm font-medium">تسجيل الخروج</span>
            </button>
          </div>
        </aside>

        {/* Main content */}
       <main className="flex-1 space-y-8">
  <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div className="lg:col-span-2 bg-surface-container-lowest p-6 md:p-8 rounded-3xl flex flex-col md:flex-row gap-6 items-center shadow-sm">
      <Avatar name={user?.full_name} size="lg" />
      <div className="flex-1 text-center md:text-right w-full">
        <h2 className="text-2xl font-bold text-primary mb-2">
          أهلاً بك، {user?.full_name}!
        </h2>
        <p className="text-on-surface-variant mb-4">{user?.email}</p>
        <span
          className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${
            isAdmin
              ? 'bg-secondary/10 text-secondary'
              : 'bg-primary-container/10 text-primary-container'
          }`}
        >
          {isAdmin ? 'حساب أدمن' : 'عميل'}
        </span>
      </div>
    </div>
{!ordersLoading && orders.length > 0 && (
  <div className="relative bg-primary text-white p-6 rounded-3xl shadow-sm flex flex-col justify-between overflow-hidden">
    {/* عناصر زخرفية بالخلفية */}
    <div className="absolute -top-6 -left-6 w-28 h-28 bg-white/5 rounded-full" />
    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-secondary/20 rounded-full blur-2xl" />

    <div className="relative z-10 flex items-center justify-between mb-6">
      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
        <span className="material-symbols-outlined text-2xl">payments</span>
      </div>
      <span className="text-xs bg-white/10 px-3 py-1 rounded-full">
        {orders.length} {orders.length === 1 ? 'طلب' : 'طلبات'}
      </span>
    </div>

    <div className="relative z-10">
      <p className="text-white/70 text-sm mb-1">إجمالي المدفوع بالموقع</p>
      <h3 className="text-3xl font-bold">{totalSpent.toFixed(2)} د.أ</h3>
    </div>
  </div>
)}
  </section>

  {!ordersLoading && orders.length > 0 && (
    <>
            

              {/* الطلبات النشطة */}
              <section>
                <h2 className="text-lg font-bold text-primary flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-secondary">local_shipping</span>
                  الطلبات النشطة
                </h2>
                {activeOrders.length === 0 ? (
                  <p className="text-on-surface-variant text-sm">مفيش طلبات نشطة حاليًا</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeOrders.map((order) => {
                      const status = STATUS_LABELS[order.order_status] || {
                        label: order.order_status,
                        className: 'bg-surface-container text-on-surface-variant',
                      }
                      return (
                        <div key={order.id} className="bg-white border border-outline-variant/50 p-5 rounded-xl">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="text-xs text-on-surface-variant">طلب #{order.id}</p>
                              <h4 className="font-bold text-primary">{getOrderSummaryText(order)}</h4>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${status.className}`}>
                              {status.label}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-on-surface-variant">
                              {new Date(order.created_at).toLocaleDateString('ar-EG')}
                            </span>
                            <span className="font-bold text-primary">
                              {Number(order.total_amount).toFixed(2)} د.أ
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              {/* سجل الطلبات */}
              <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-outline-variant">
                  <h2 className="text-lg font-bold text-primary">سجل الطلبات السابقة</h2>
                </div>
                {pastOrders.length === 0 ? (
                  <p className="p-6 text-on-surface-variant text-sm">مفيش طلبات مكتملة أو ملغاة لسه</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right">
                      <thead>
                        <tr className="bg-surface-container/40 text-on-surface-variant text-xs">
                          <th className="px-4 py-3 font-semibold">رقم الطلب</th>
                          <th className="px-4 py-3 font-semibold">التاريخ</th>
                          <th className="px-4 py-3 font-semibold">المنتجات</th>
                          <th className="px-4 py-3 font-semibold">الإجمالي</th>
                          <th className="px-4 py-3 font-semibold">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/40">
                        {pastOrders.map((order) => {
                          const status = STATUS_LABELS[order.order_status] || {
                            label: order.order_status,
                            className: 'text-on-surface-variant',
                          }
                          return (
                            <tr key={order.id}>
                              <td className="px-4 py-3 font-medium">#{order.id}</td>
                              <td className="px-4 py-3 text-sm text-on-surface-variant">
                                {new Date(order.created_at).toLocaleDateString('ar-EG')}
                              </td>
                              <td className="px-4 py-3 text-sm">{getOrderSummaryText(order)}</td>
                              <td className="px-4 py-3 font-bold text-primary">
                                {Number(order.total_amount).toFixed(2)} د.أ
                              </td>
                              <td className="px-4 py-3">
                                <span className={`text-xs font-bold ${status.className}`}>
                                  {status.label}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* Mobile logout */}
          <button
            onClick={logout}
            className="md:hidden w-full flex items-center justify-center gap-2 text-error border border-error/30 py-3 rounded-lg hover:bg-error/10 transition-colors"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-sm font-medium">تسجيل الخروج</span>
          </button>
        </main>
      </div>
    </div>
  )
}

export default Profile