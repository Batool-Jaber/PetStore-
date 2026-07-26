import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { checkout } from '../../services/orderService'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'

const STANDARD_FEE = 2
const EXPRESS_FEE = 4

const GOVERNORATES = {
  'عمّان': ['عمّان', 'ماركا', 'الجبيهة', 'صويلح', 'أبو نصير'],
  'إربد': ['إربد', 'الرمثا', 'الحصن', 'بني كنانة'],
  'الزرقاء': ['الزرقاء', 'الرصيفة', 'الهاشمية'],
  'البلقاء': ['السلط', 'الفحيص', 'ماحص'],
  'المفرق': ['المفرق', 'الرويشد'],
  'الكرك': ['الكرك', 'القصر', 'المزار الجنوبي'],
  'معان': ['معان', 'الشوبك'],
  'الطفيلة': ['الطفيلة', 'بصيرا'],
  'مأدبا': ['مأدبا', 'ذيبان'],
  'جرش': ['جرش', 'سوف'],
  'عجلون': ['عجلون', 'كفرنجة'],
  'العقبة': ['العقبة'],
}

const PHONE_REGEX = /^07[789]\d{7}$/

function Checkout() {
  const { cart, refreshCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [phone, setPhone] = useState(user?.phone || '')
  const [phoneError, setPhoneError] = useState('')
  const [governorate, setGovernorate] = useState('')
  const [city, setCity] = useState('')
  const [addressDetails, setAddressDetails] = useState('')
  const [deliveryType, setDeliveryType] = useState('standard')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const items = cart?.items || []
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )
  const deliveryFee = deliveryType === 'express' ? EXPRESS_FEE : STANDARD_FEE
  const total = subtotal + (items.length > 0 ? deliveryFee : 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!PHONE_REGEX.test(phone)) {
      setPhoneError('الرجاء إدخال رقم هاتف أردني صحيح مكوّن من 10 أرقام ويبدأ بـ 07')
      return
    }
    setPhoneError('')

    setLoading(true)
    const fullAddress = `${governorate} - ${city} - ${addressDetails}`

    try {
      await checkout({
        shipping_address: fullAddress,
        payment_method: 'cash',
        phone,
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
      <div className="max-w-6xl mx-auto px-4 md:px-16 py-10">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-8">
          إتمام الشراء
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {error && (
              <div className="bg-error/10 text-error p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white">
                  <span className="material-symbols-outlined">location_on</span>
                </div>
                <h2 className="text-xl font-bold text-primary">عنوان الشحن</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium block px-1">رقم الجوال</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    if (phoneError) setPhoneError('')
                  }}
                  required
                  placeholder="07xxxxxxxx"
                  className={`w-full h-12 px-4 rounded-lg border bg-surface focus:ring-1 focus:ring-primary transition-all outline-none ${
                    phoneError ? 'border-error' : 'border-outline-variant focus:border-primary'
                  }`}
                />
                {phoneError && <p className="text-error text-xs px-1">{phoneError}</p>}
              </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium block px-1">المحافظة</label>
                  <select
                    value={governorate}
                    onChange={(e) => {
                      setGovernorate(e.target.value)
                      setCity('')
                    }}
                    required
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
                  >
                    <option value="">اختاري المحافظة</option>
                    {Object.keys(GOVERNORATES).map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium block px-1">المدينة</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    disabled={!governorate}
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none disabled:opacity-50"
                  >
                    <option value="">
                      {governorate ? 'اختاري المدينة' : 'اختاري المحافظة أولاً'}
                    </option>
                    {governorate &&
                      GOVERNORATES[governorate].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium block px-1">
                    تفاصيل العنوان (الحي، الشارع، رقم المبنى)
                  </label>
                  <input
                    type="text"
                    value={addressDetails}
                    onChange={(e) => setAddressDetails(e.target.value)}
                    required
                    placeholder="مثال: حي الجامعة، شارع 15، مبنى 3"
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white">
                  <span className="material-symbols-outlined">local_shipping</span>
                </div>
                <h2 className="text-xl font-bold text-primary">طريقة التوصيل</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`relative flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                    deliveryType === 'standard'
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:border-primary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    className="hidden"
                    checked={deliveryType === 'standard'}
                    onChange={() => setDeliveryType('standard')}
                  />
                  <div className="flex-1">
                    <div className="font-bold text-primary mb-1">شحن عادي</div>
                    <div className="text-sm text-on-surface-variant">
                      يصل خلال 3-5 أيام عمل
                    </div>
                  </div>
                  <div className="font-bold text-primary">
                    {STANDARD_FEE.toFixed(2)} د.أ
                  </div>
                </label>

                <label
                  className={`relative flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                    deliveryType === 'express'
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:border-primary/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    className="hidden"
                    checked={deliveryType === 'express'}
                    onChange={() => setDeliveryType('express')}
                  />
                  <div className="flex-1">
                    <div className="font-bold text-primary mb-1">توصيل سريع</div>
                    <div className="text-sm text-on-surface-variant">
                      يصل خلال 24-48 ساعة
                    </div>
                  </div>
                  <div className="font-bold text-primary">
                    {EXPRESS_FEE.toFixed(2)} د.أ
                  </div>
                </label>
              </div>
            </section>

            <section className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white">
                  <span className="material-symbols-outlined">payments</span>
                </div>
                <h2 className="text-xl font-bold text-primary">طريقة الدفع</h2>
              </div>

              <div className="flex items-center gap-4 p-4 border-2 border-primary bg-primary/5 rounded-xl">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-primary shadow-sm">
                  <span className="material-symbols-outlined">payments</span>
                </div>
                <div>
                  <span className="font-bold text-primary block">
                    الدفع عند الاستلام
                  </span>
                  <span className="text-sm text-on-surface-variant">
                    الطريقة الوحيدة المتاحة حاليًا
                  </span>
                </div>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-primary mb-4">ملخص الطلب</h3>

                <div className="space-y-3 mb-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-container flex items-center justify-center">
                        {item.product.image_url ? (
                          <img
                            className="w-full h-full object-cover"
                            src={item.product.image_url}
                            alt={item.product.name}
                          />
                        ) : (
                          <span className="material-symbols-outlined text-xl text-outline-variant">
                            pets
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-on-surface truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          الكمية: {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-primary shrink-0">
                        {(Number(item.product.price) * item.quantity).toFixed(2)} د.أ
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-outline-variant pt-4 space-y-2">
                  <div className="flex justify-between text-on-surface-variant text-sm">
                    <span>المجموع الفرعي</span>
                    <span>{subtotal.toFixed(2)} د.أ</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant text-sm">
                    <span>رسوم التوصيل</span>
                    <span>{deliveryFee.toFixed(2)} د.أ</span>
                  </div>
                  <div className="flex justify-between font-bold text-primary text-lg pt-2 border-t border-outline-variant">
                    <span>الإجمالي</span>
                    <span>{total.toFixed(2)} د.أ</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-primary text-white font-semibold rounded-lg hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all mt-6"
                >
                  {loading ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
                </button>
              </div>

              <div className="bg-primary/5 rounded-xl p-6 border border-primary/10 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm">
                  <span className="material-symbols-outlined">verified_user</span>
                </div>
                <div>
                  <h4 className="font-bold text-primary mb-1">تسوّقي بكل ثقة</h4>
                  <p className="text-sm text-on-surface-variant">
                    بياناتك محمية، والدفع عند الاستلام بدون أي مخاطر.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}

export default Checkout