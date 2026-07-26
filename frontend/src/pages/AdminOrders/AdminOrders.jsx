import { useState, useEffect, useMemo } from 'react'
import { getAllOrdersAdmin, updateOrderStatus } from '../../services/orderService'
import { getProducts } from '../../services/productService'

const STATUS_OPTIONS = ['pending', 'shipped', 'delivered', 'cancelled']

const STATUS_LABELS = {
  pending: { label: 'قيد المعالجة', className: 'bg-primary-container/10 text-primary-container' },
  shipped: { label: 'قيد الشحن', className: 'bg-secondary/10 text-secondary' },
  delivered: { label: 'تم التوصيل', className: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'ملغى', className: 'bg-error/10 text-error' },
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [productNameById, setProductNameById] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchAll = async () => {
    try {
      const [ordersData, productsData] = await Promise.all([
        getAllOrdersAdmin(),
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

  useEffect(() => {
    fetchAll()
  }, [])

  const filteredOrders = useMemo(() => {
    if (!statusFilter) return orders
    return orders.filter((o) => o.order_status === statusFilter)
  }, [orders, statusFilter])

  const getOrderSummaryText = (order) => {
    if (order.items.length === 0) return ''
    const first = productNameById[order.items[0].product_id] || `منتج #${order.items[0].product_id}`
    const rest = order.items.length - 1
    return rest > 0 ? `${first} + ${rest} منتج آخر` : first
  }

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      const updated = await updateOrderStatus(orderId, newStatus)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر تحديث حالة الطلب')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) return <p className="text-on-surface-variant">جاري التحميل...</p>
  if (error) return <p className="text-error">{error}</p>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-primary">إدارة الطلبات</h1>
        <p className="text-on-surface-variant text-sm">
          عرض كل طلبات المستخدمين وتحديث حالتها
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 p-4 mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 px-4 rounded-lg bg-surface-container border-none focus:ring-2 focus:ring-primary/20 outline-none"
        >
          <option value="">كل الحالات</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s].label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden">
        {filteredOrders.length === 0 ? (
          <p className="p-8 text-center text-on-surface-variant">
            لا توجد طلبات مطابقة
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container/40 text-on-surface-variant text-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">رقم الطلب</th>
                  <th className="px-4 py-3 font-semibold">المستخدم</th>
                  <th className="px-4 py-3 font-semibold">المنتجات</th>
                  <th className="px-4 py-3 font-semibold">الإجمالي</th>
                  <th className="px-4 py-3 font-semibold">الهاتف</th>
                  <th className="px-4 py-3 font-semibold">الحالة</th>
                  <th className="px-4 py-3 font-semibold">تغيير الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {filteredOrders.map((order) => {
                  const status = STATUS_LABELS[order.order_status] || {
                    label: order.order_status,
                    className: 'bg-surface-container text-on-surface-variant',
                  }
                  return (
                    <tr key={order.id} className="hover:bg-surface/60 transition-colors">
                      <td className="px-4 py-3 font-medium text-primary">#{order.id}</td>
                      <td className="px-4 py-3 text-on-surface-variant text-sm">
                        المستخدم رقم {order.user_id}
                      </td>
                      <td className="px-4 py-3 text-sm">{getOrderSummaryText(order)}</td>
                      <td className="px-4 py-3 font-semibold">
                        {Number(order.total_amount).toFixed(2)} د.أ
                      </td>
                      <td className="px-4 py-3 text-sm text-on-surface-variant" dir="ltr">
                        {order.phone || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.order_status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="h-9 px-3 rounded-lg border border-outline-variant bg-surface text-sm focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s].label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminOrders