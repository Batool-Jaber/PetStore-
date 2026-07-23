import { useState, useEffect } from 'react'
import { getOrders } from '../../services/orderService'
import { getProducts } from '../../services/productService'

const STATUS_LABELS = {
  pending: { label: 'قيد المعالجة', className: 'bg-primary-container/10 text-primary-container' },
  shipped: { label: 'تم الشحن', className: 'bg-secondary/10 text-secondary' },
  delivered: { label: 'تم التوصيل', className: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'ملغى', className: 'bg-error/10 text-error' },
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

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 md:px-16 py-10">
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
          <div className="space-y-4">
            {orders.map((order) => {
              const status = STATUS_LABELS[order.order_status] || {
                label: order.order_status,
                className: 'bg-surface-container text-on-surface-variant',
              }
              return (
                <div key={order.id} className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-bold text-primary">طلب #{order.id}</p>
                      <p className="text-xs text-on-surface-variant">
                        {new Date(order.created_at).toLocaleDateString('ar-EG')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${status.className}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="space-y-1 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-on-surface-variant">
                        <span>
                          {productNameById[item.product_id] || `منتج #${item.product_id}`} × {item.quantity}
                        </span>
                        <span>
                          {(Number(item.price_at_purchase) * item.quantity).toFixed(2)} د.أ
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-outline-variant">
                    <span className="text-sm text-on-surface-variant">
                      طريقة الدفع: {order.payment_method === 'cash' ? 'عند الاستلام' : 'بطاقة'}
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
      </div>
    </div>
  )
}

export default Orders