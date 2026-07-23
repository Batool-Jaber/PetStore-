import { useCart } from '../../hooks/useCart'
import { Link, useNavigate } from 'react-router-dom'

function Cart() {
  const { cart, loading, updateItem, removeItem } = useCart()
  const DELIVERY_FEE = 2
  const navigate = useNavigate()

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="font-sans text-on-surface-variant">جاري التحميل...</p>
      </div>
    )

  const items = cart?.items || []
  const subtotal = items.reduce(
  (sum, item) => sum + Number(item.product.price) * item.quantity,
  0
)
const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0)


  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 0) return
    try {
      await updateItem(item.id, newQty)
    } catch (err) {
      alert(err.response?.data?.detail || 'حدث خطأ، حاول مرة أخرى')
    }
  }

  const handleRemove = async (item) => {
    try {
      await removeItem(item.id)
    } catch (err) {
      alert(err.response?.data?.detail || 'تعذر حذف المنتج من السلة')
    }
  }

  return (
    <div className="min-h-screen bg-surface font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-10">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">
            سلة التسوق الخاصة بك
          </h1>
          <p className="text-on-surface-variant mt-2">
            {items.length === 0
              ? 'سلتك فارغة حاليًا'
              : `لديك ${items.length} منتج${items.length > 1 ? 'ات' : ''} بسلتك`}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 block">
              shopping_cart
            </span>
            <Link
              to="/products"
              className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-all"
            >
              تصفحي المنتجات
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Items List */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-xl shadow-[0px_4px_20px_rgba(0,35,102,0.05)] hover:shadow-[0px_8px_30px_rgba(0,35,102,0.08)] transition-all flex flex-col sm:flex-row gap-4"
                >
                  <div className="w-full sm:w-32 h-32 rounded-lg overflow-hidden shrink-0 bg-surface-container flex items-center justify-center">
                    {item.product.image_url ? (
                      <img
                        className="w-full h-full object-cover"
                        src={item.product.image_url}
                        alt={item.product.name}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-outline-variant">
                        pets
                      </span>
                    )}
                  </div>

                  <div className="flex-grow flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-primary text-lg">
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() => handleRemove(item)}
                        className="text-error hover:bg-error/10 p-2 rounded-full transition-colors"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      <div className="flex items-center gap-4 bg-surface-container rounded-full px-2">
                        <button
                          onClick={() => handleQuantityChange(item, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container-highest rounded-full transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            remove
                          </span>
                        </button>
                        <span className="w-4 text-center font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-primary hover:bg-surface-container-highest rounded-full transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            add
                          </span>
                        </button>
                      </div>
                      <span className="font-bold text-primary text-lg">
                        {Number(item.product.price).toFixed(2)} د.أ
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-primary font-medium mt-2 hover:underline w-fit"
              >
                <span className="material-symbols-outlined">arrow_forward</span>
                العودة للتسوق
              </Link>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-white p-6 rounded-xl shadow-sm sticky top-24 space-y-6">
              <div>
                <h3 className="font-bold text-primary text-lg mb-4">
                    ملخص الطلب
                </h3>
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
                </div>

                <p className="text-xs text-on-surface-variant bg-surface-container p-3 rounded-lg">
                  ⚠️ الكمية المتوفرة بالمخزون قد تتغيّر حتى إتمام الشراء فعليًا.
                </p>

             <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-secondary text-white py-4 rounded-lg font-semibold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>إتمام عملية الشراء</span>
                <span className="material-symbols-outlined">
                  shopping_cart_checkout
                </span>
              </button>
                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-center gap-3 text-on-surface-variant text-sm">
                    <span className="material-symbols-outlined text-primary text-lg">
                      verified
                    </span>
                    دفع آمن 100%
                  </div>
                  <div className="flex items-center gap-3 text-on-surface-variant text-sm">
                    <span className="material-symbols-outlined text-primary text-lg">
                      local_shipping
                    </span>
                    توصيل سريع خلال 2-3 أيام
                  </div>
                  <div className="flex items-center gap-3 text-on-surface-variant text-sm">
                    <span className="material-symbols-outlined text-primary text-lg">
                      keyboard_return
                    </span>
                    إرجاع سهل خلال 14 يوم
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart