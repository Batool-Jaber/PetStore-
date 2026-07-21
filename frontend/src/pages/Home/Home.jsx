import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../services/categoryService'
import { getProducts } from '../../services/productService'

// أيقونة افتراضية لكل فئة حسب كلمات مفتاحية بالاسم (عربي/إنجليزي)
// أي فئة جديدة مش متعرفة بتاخد الأيقونة الافتراضية تلقائيًا
const CATEGORY_ICON_MAP = [
  { keywords: ['food', 'طعام', 'غذاء', 'أكل'], icon: 'restaurant' },
  { keywords: ['toy', 'لعب', 'ألعاب'], icon: 'toys' },
  { keywords: ['health', 'صحة', 'دواء', 'علاج'], icon: 'health_and_safety' },
  { keywords: ['groom', 'عناية', 'نظافة'], icon: 'clean_hands' },
  { keywords: ['dog', 'كلاب', 'كلب'], icon: 'pets' },
  { keywords: ['cat', 'قطط', 'قطة'], icon: 'pets' },
  { keywords: ['bird', 'طيور', 'طير'], icon: 'flutter_dash' },
  { keywords: ['accessor', 'اكسسوار', 'إكسسوار'], icon: 'checkroom' },
]
const DEFAULT_ICON = 'category'

// ألوان متبادلة لكروت الفئات، ماخوذة من التوكنز الأساسية
const CATEGORY_COLOR_STYLES = [
  'bg-primary/5 text-primary',
  'bg-secondary/10 text-secondary',
]

function getCategoryIcon(name = '') {
  const lower = name.toLowerCase()
  const match = CATEGORY_ICON_MAP.find((entry) =>
    entry.keywords.some((k) => lower.includes(k))
  )
  return match ? match.icon : DEFAULT_ICON
}

function Home() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts(),
        ])
        setCategories(categoriesData)
        setProducts(productsData)
      } catch (err) {
        setError('حدث خطأ أثناء تحميل البيانات')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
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

  const featuredProduct = products[0]
  const restProducts = products.slice(1)

  return (
    <div className="font-sans bg-surface" dir="rtl">
      {/* Hero */}
      <section className="relative w-full h-[420px] sm:h-[500px] md:h-[600px] overflow-hidden flex items-center bg-primary">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-l from-primary/80 via-primary/20 to-transparent z-10" />
         <img
  className="w-full h-full object-cover object-[center_35%]"
  alt="حيوان أليف سعيد"
  src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=1200&q=80"
/>
        </div>
        <div className="relative z-20 max-w-6xl mx-auto px-4 md:px-16 w-full text-white">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold leading-tight">
              العناية الملكية لحيوانك الأليف المفضل
            </h1>
            <p className="text-lg opacity-90">
              اكتشف مجموعتنا المختارة من الأغذية الفاخرة، الألعاب المبتكرة،
              ومستلزمات الراحة التي تليق بصديقك الوفي.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                to="/products"
                className="bg-secondary text-white px-8 py-4 rounded-xl font-semibold hover:brightness-110 transition-all shadow-lg"
              >
                تسوق مستلزمات الحيوانات
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-16 px-4 md:px-16 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-primary">
            تسوق حسب الفئة
          </h2>
          <div className="h-1 w-20 bg-secondary mx-auto mt-4 rounded-full" />
        </div>

        {categories.length === 0 ? (
          <p className="text-center text-on-surface-variant">
            لا توجد فئات حاليًا
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to="/categories"
                className={`group flex flex-col items-center justify-center gap-3 aspect-square rounded-xl shadow-[0px_4px_20px_rgba(0,35,102,0.05)] hover:shadow-[0px_8px_30px_rgba(0,35,102,0.08)] transition-all ${CATEGORY_COLOR_STYLES[i % CATEGORY_COLOR_STYLES.length]}`}
              >
                <span className="material-symbols-outlined text-4xl">
                  {getCategoryIcon(cat.name)}
                </span>
                <span className="font-semibold text-lg">{cat.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products - Bento Grid */}
      <section className="py-16 px-4 md:px-16 bg-surface-container/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-secondary text-sm font-medium tracking-wider uppercase">
                منتجاتنا
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-primary mt-2">
                منتجات مميزة
              </h2>
            </div>
            <Link
              to="/products"
              className="text-primary-container font-semibold hover:underline flex items-center gap-1"
            >
              عرض الكل
              <span className="material-symbols-outlined text-sm">
                arrow_back
              </span>
            </Link>
          </div>

          {products.length === 0 ? (
            <p className="text-center text-on-surface-variant">
              لا توجد منتجات حاليًا
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Large feature card - أول منتج بالقائمة */}
              {featuredProduct && (
               <div className="md:col-span-2 md:row-span-2 bg-white rounded-xl p-5 md:p-8 flex flex-col justify-between shadow-[0px_4px_20px_rgba(0,35,102,0.05)]">
                  <div className="w-full h-64 flex items-center justify-center mb-6">
                    {featuredProduct.image_url ? (
                      <img
                        className="w-full h-full object-contain"
                        src={featuredProduct.image_url}
                        alt={featuredProduct.name}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-8xl text-outline-variant">
                        pets
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-primary mb-2">
                      {featuredProduct.name}
                    </h3>
                    {featuredProduct.description && (
                      <p className="text-on-surface-variant mb-6">
                        {featuredProduct.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">
                        {Number(featuredProduct.price).toFixed(2)} د.أ
                      </span>
                      <button className="bg-secondary text-white px-6 py-2 rounded-lg font-medium hover:brightness-110 transition-colors">
                        أضف للسلة
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* باقي المنتجات - كروت عادية */}
              {restProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,35,102,0.05)] hover:shadow-[0px_8px_30px_rgba(0,35,102,0.08)] transition-all flex flex-col"
                >
                  <div className="aspect-square mb-4 flex items-center justify-center">
                    {p.image_url ? (
                      <img
                        className="w-full h-full object-contain"
                        src={p.image_url}
                        alt={p.name}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-6xl text-outline-variant">
                        pets
                      </span>
                    )}
                  </div>
                  <h4 className="font-semibold text-primary text-lg mb-3">
                    {p.name}
                  </h4>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="font-semibold text-primary">
                      {Number(p.price).toFixed(2)} د.أ
                    </span>
                    <button className="bg-primary text-white p-2 rounded-lg hover:bg-primary-container transition-colors">
                      <span className="material-symbols-outlined block">
                        add_shopping_cart
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 px-4 md:px-16">
        <div className="max-w-6xl mx-auto bg-primary-container rounded-3xl p-8 md:p-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
            <div className="md:w-1/2 text-white">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                انضم إلى عائلتنا الملكية
              </h2>
              <p className="opacity-80">
                اشترك في نشرتنا الإخبارية للحصول على نصائح حصرية للعناية
                بحيوانك، وعروض خاصة تصلك أولاً.
              </p>
            </div>
            <div className="md:w-1/2 w-full">
              <form
                className="flex flex-col sm:flex-row gap-4"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  className="flex-grow bg-white/10 border border-white/20 text-white placeholder:text-white/60 rounded-xl px-6 py-4 focus:ring-2 focus:ring-secondary focus:border-transparent outline-none backdrop-blur-md"
                  placeholder="بريدك الإلكتروني"
                  type="email"
                />
                <button className="bg-secondary text-white px-8 py-4 rounded-xl font-semibold hover:brightness-110 transition-all whitespace-nowrap">
                  اشترك الآن
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-16 py-16 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-3xl">pets</span>
              <h3 className="text-xl font-bold">Royal Pet Store</h3>
            </div>
            <p className="text-white/70 text-sm">
              نحن نقدم تجربة تسوق استثنائية لكل حيوان أليف وصاحبه، مع
              التركيز على الجودة والرفاهية.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold">روابط سريعة</h4>
            <ul className="space-y-2 text-white/70 text-sm">
              <li>
                <Link to="/categories" className="hover:text-secondary">
                  الفئات
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-secondary">
                  المنتجات
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold">تواصل معنا</h4>
            <p className="text-white/70 text-sm">care@royalpet.com</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-6 text-center text-white/50 text-sm">
          © 2026 Royal Pet Store. جميع الحقوق محفوظة.
        </div>
      </footer>
    </div>
  )
}

export default Home