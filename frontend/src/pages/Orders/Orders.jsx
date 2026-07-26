import { useState, useEffect } from 'react'
import { getOrders } from '../../services/orderService'
import { getProducts } from '../../services/productService'

const ACTIVE_STATUSES = ['pending', 'shipped']

const STATUS_LABELS = {
  pending: { label: 'قيد المعالجة', className: 'bg-primary-container/10 text-primary-container' },
  shipped: { label: 'قيد الشحن', className: 'bg-secondary/10 text-secondary' },
  delivered: { label: 'تم التوصيل', className: 'text-emerald-600' },
  cancelled: { label: 'ملغى', className: 'text-error' },
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [productNameById, setProductNameById] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAll = async () => {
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
        setError('تعذر تحميل الطلبات')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="font-sans text-on-surface-variant">جاري التحميل...</p>
      </div>
    )
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="font-sans text-error">{error}</p>
      </div>
    )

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
      <div className="max-w-5xl mx-auto px-4 md:px-16 py-10">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-8">
          طلباتي
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 block">
              shopping_bag
            </span>
            <p className="text-on-surface-variant">مفيش طلبات لسه</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* إجمالي المدفوع */}
            <div className="bg-primary text-white p-6 rounded-2xl shadow-sm flex items-center justify-between max-w-sm">
              <div>
                <p className="text-white/70 text-sm mb-1">إجمالي المدفوع بالموقع</p>
                <h3 className="text-2xl font-bold">{totalSpent.toFixed(2)} د.أ</h3>
              </div>
              <span className="material-symbols-outlined text-4xl opacity-30">payments</span>
            </div>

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
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders