import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { checkout } from '../../services/orderService'
import { useCart } from '../../hooks/useCart'

const DELIVERY_FEE = 2

function Checkout() {
  const { cart, refreshCart } = useCart()
  const navigate = useNavigate()

  const [shippingAddress, setShippingAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const items = cart?.items || []
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )
  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await checkout({
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
      })
      await refreshCart()
      navigate('/orders')
    } catch (err) {
      setError(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface font-sans" dir="rtl">
        <div className="bg-white p-12 rounded-2xl text-center shadow-sm">
          <p className="text-on-surface-variant mb-6">سلتك فارغة، أضيفي منتجات أولاً</p>
          <Link
            to="/products"
            className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-all"
          >
            تصفحي المنتجات
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 md:px-16 py-10">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-8">
          إتمام الشراء
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {error && (
              <div className="bg-error/10 text-error p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm space-y-2">
              <label className="text-sm font-medium block px-1">عنوان الشحن</label>
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                required
                rows={4}
                placeholder="المدينة، الحي، الشارع، رقم المبنى..."
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none resize-none"
              />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm space-y-3">
              <label className="text-sm font-medium block px-1">طريقة الدفع</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex-1 py-3 rounded-lg font-medium border transition-colors ${
                    paymentMethod === 'cash'
                      ? 'bg-primary text-white border-primary'
                      : 'border-outline-variant text-on-surface-variant hover:border-primary'
                  }`}
                >
                  الدفع عند الاستلام
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex-1 py-3 rounded-lg font-medium border transition-colors ${
                    paymentMethod === 'card'
                      ? 'bg-primary text-white border-primary'
                      : 'border-outline-variant text-on-surface-variant hover:border-primary'
                  }`}
                >
                  بطاقة
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm h-fit space-y-4">
            <h2 className="font-bold text-primary text-lg">ملخص الطلب</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-on-surface-variant">
                <span>المجموع الفرعي</span>
                <span>{subtotal.toFixed(2)} د.أ</span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>التوصيل</span>
                <span>{DELIVERY_FEE.toFixed(2)} د.أ</span>
              </div>
              <div className="flex justify-between font-bold text-primary text-lg pt-2 border-t border-outline-variant">
                <span>الإجمالي</span>
                <span>{total.toFixed(2)} د.أ</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-secondary text-white font-semibold rounded-lg hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all"
            >
              {loading ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Checkout